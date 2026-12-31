// Every word of the control room. RADIO is also what gets recorded: ../pesquisa/falas/096.json is made from it.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Who = 'plane' | 'team' | 'desk' | 'hut' | 'lift' | 'hill' | 'light'
export interface Said { who: Who; t: Text }
const plane = (en: string, pt: string): Said => ({ who: 'plane', t: x(en, pt) })
const team = (en: string, pt: string): Said => ({ who: 'team', t: x(en, pt) })
const desk = (en: string, pt: string): Said => ({ who: 'desk', t: x(en, pt) })
const tel = (who: Who, en: string, pt: string): Said => ({ who, t: x(en, pt) })

/** plane: the surveillance plane. team: Tau-1, the people on the ground. desk: whoever sits beside you in the room. */
export const NAMES: Record<Who, Text> = { plane: x('The plane', 'O avião'), team: x('Tau-1, on the ground', 'Tau-1, em terra'), desk: x('Beside you', 'Ao seu lado'),
  hut: x('Mountain hut', 'Refúgio da montanha'), lift: x('Cable car, top station', 'Teleférico, estação de cima'), hill: x('House on the hill', 'Casa da colina'), light: x('Lighthouse, Ponta do Sal', 'Farol da Ponta do Sal') }

export const RADIO: Record<string, Said> = {
  // the start
  out: plane('He is out of the cube, running south-east in a straight line. We stay above and behind him, where his back is all there is to see. Whoever saw his face is somewhere on that line.', 'Ele saiu do cubo e corre para sudeste, em linha reta. Vamos por cima e por trás, de onde só se veem as costas. Quem viu o rosto está em algum ponto dessa linha.'),
  towns: team('There are three towns on the line. Anybody who goes to the window to look is the next one he runs to. We can empty one town at a time. Which one first?', 'Há três cidades na linha. Quem for à janela olhar vira o próximo que ele procura. Dá para esvaziar uma cidade de cada vez. Qual primeiro?'),
  rain: plane('Rain reaches Moinho Velho at six minutes past seven. In the rain, the helicopters cannot land there.', 'A chuva chega em Moinho Velho às sete e seis. Com chuva, os helicópteros não pousam lá.'),
  who: desk('He started to scream at five twenty-eight. Somebody saw his face in that minute, and may not even know it. There are four telephones on the line. Ask each of them what they were doing.', 'Ele começou a gritar às cinco e vinte e oito. Alguém viu o rosto dele nesse minuto, e pode nem saber. Há quatro telefones na linha. Pergunte a cada pessoa o que ela estava fazendo.'),
  // the helicopters
  send0: team('On our way to Alto da Cinza. Everybody leaves with their eyes covered.', 'A caminho de Alto da Cinza. Todo mundo sai de olhos vendados.'),
  send1: team('On our way to Vau do Sino. It is a big town. This will take almost an hour.', 'A caminho de Vau do Sino. A cidade é grande. Vai levar quase uma hora.'),
  send2: team('On our way to Moinho Velho.', 'A caminho de Moinho Velho.'),
  wet: team('We cannot land in Moinho Velho in this rain. We are bringing people out by road, a few at a time.', 'Não dá para pousar em Moinho Velho com essa chuva. Estamos tirando as pessoas pela estrada, poucas por vez.'),
  busy: team('We are still taking people out. One town at a time.', 'Ainda estamos tirando gente daqui. Uma cidade de cada vez.'),
  clear0: team('Alto da Cinza is empty. Where next?', 'Alto da Cinza está vazia. Para onde agora?'),
  clear1: team('Vau do Sino is empty. We checked the school and the church.', 'Vau do Sino está vazia. Olhamos a escola e a igreja.'),
  clear2: team('Moinho Velho is empty. The last helicopter has just left.', 'Moinho Velho está vazia. O último helicóptero acabou de sair.'),
  pass0: plane('He went through Alto da Cinza. Through the houses, not around them. Nobody was there.', 'Ele atravessou Alto da Cinza. Passou por dentro das casas, sem desviar. Não havia ninguém.'),
  pass1: plane('He crossed the river and went through Vau do Sino without slowing down. The streets are empty.', 'Cruzou o rio e atravessou Vau do Sino sem diminuir. As ruas estão vazias.'),
  pass2: plane('He is through Moinho Velho. The mill is down. Nobody was in it.', 'Passou por Moinho Velho. Derrubou o moinho. Não havia ninguém dentro.'),
  // on the way
  fast: plane('The snow is over and he is faster now. His speed changes with the distance that is left.', 'A neve acabou e ele está mais rápido. A velocidade muda com a distância que falta.'),
  road: plane('There is a highway ahead. The traffic has stopped on both sides, and the drivers were told to keep their heads down.', 'Tem uma rodovia na frente. O trânsito parou dos dois lados, e os motoristas foram avisados para baixar a cabeça.'),
  truck: plane('He turned a truck over on his way across. The driver got out with his coat over his head. He is waving at us.', 'Ele virou um caminhão ao atravessar. O motorista saiu com o casaco por cima da cabeça. Está acenando para nós.'),
  dark: plane('It is dark. I have the searchlight on his back. Nobody up here wants to see the other side.', 'Escureceu. Estou com o holofote nas costas dele. Ninguém aqui em cima quer ver o outro lado.'),
  storm: plane('Heavy rain. I lost him for a moment. The line is still straight.', 'Chuva forte. Perdi ele por um instante. A linha continua reta.'),
  // who saw it
  'tel-hut': tel('hut', 'Mountain hut, go ahead. At five twenty-eight? I was putting the kettle on, and I heard it. A scream, coming from your side. It went on and on. The dog is still under the table. I never saw a thing: the shutters were closed.', 'Refúgio, pode falar. Às cinco e vinte e oito? Eu punha a chaleira no fogo e ouvi. Um grito, vindo daí, que não acabava mais. O cachorro ainda está embaixo da mesa. Ver, não vi nada: as janelas estavam fechadas.'),
  'tel-lift': tel('lift', 'Cable car, top station. I saw him, yes! He was running down the valley, straight as a ruler. Very tall, very pale. From up here you only get his back. Is somebody after him?', 'Teleférico, estação de cima. Vi, vi sim! Ele descia o vale correndo, reto que nem régua. Muito alto, muito pálido. Daqui de cima, só dá para ver as costas. Tem alguém atrás dele?'),
  'tel-hill': tel('hill', 'Hello? At five twenty-eight I was drawing. I do covers for ghost stories. My grandmother used to tell one about a tall, pale man who hides his face, so I made up a face for him. I was just doing the eyes. Why, do you want to buy it?', 'Alô? Às cinco e vinte e oito eu estava desenhando. Faço capa de livro de assombração. Minha avó contava a história de um homem pálido e comprido que esconde o rosto, e eu inventei um rosto para ele. Estava bem nos olhos. Por quê, quer comprar?'),
  'tel-light': tel('light', 'Lighthouse, Ivone Prado speaking. Nothing strange here, no. I was hanging up some photos. I found a roll of film in a drawer, from a trip to the mountains in 1998, and only had it developed today. One of them has a pale little speck, high on the slope. It must be the paper.', 'Farol, Ivone Prado falando. Nada de estranho, não. Eu estava pendurando umas fotos. Achei um filme na gaveta, de uma viagem à serra em 1998, e só mandei revelar hoje. Numa delas tem um pontinho claro, lá no alto da encosta. Deve ser defeito do papel.'),
  // what the person beside you makes of it
  'not-hut': desk('She only heard him. The scream does nothing to anybody. The captain who first caught him heard it up close, and lived to tell it.', 'Ela só ouviu. O grito não faz nada com ninguém. O capitão que pegou ele pela primeira vez ouviu tudo de perto, e está aí para contar.'),
  'not-lift': desk('He saw the back, and by then the screaming had already started. His back does nothing. That is why the plane stays where it is.', 'Ele viu as costas, e o grito já tinha começado. As costas não fazem nada. É por isso que o avião fica onde está.'),
  'not-hill': desk('A drawing does not count. She can draw as many eyes as she likes: he will not even turn his head.', 'Desenho não conta. Ela pode desenhar quantos olhos quiser: ele nem vira a cabeça.'),
  speck: desk('Wait, do not hang up. A photo of the mountains, with a pale speck on the slope. Think how big he would be, seen from that far.', 'Espere, não desligue. Uma foto da serra, com um pontinho claro na encosta. Pense no tamanho que ele teria, visto de tão longe.'),
  found: desk('That speck is him. Four pixels, and she never noticed. That was enough. The line ends at her house.', 'Esse pontinho é ele. Quatro pixels, e ela nem percebeu. Bastou. A linha acaba na casa dela.'),
  'tel-turn': tel('light', 'All right, it is face down on the table. There. So he has stopped, has he?', 'Pronto, virei. Está de cara para a mesa. Então ele parou, não parou?'),
  // said to somebody who did not see it: each of them now wants to go and look, which is how it would really happen
  'wrong-hut': tel('hut', 'His face? I saw no face at all, the shutters were closed. But now you have scared me. I am going to open them a crack and see if he is out there.', 'O rosto? Não vi rosto nenhum, as janelas estavam fechadas. Mas agora fiquei com medo. Vou abrir uma fresta e ver se ele está aí fora.'),
  'wrong-lift': tel('lift', 'The face, no. Only his back. But there is a telescope up here for the tourists. Shall I find him again and make sure?', 'O rosto, não. Só as costas. Mas tem uma luneta aqui em cima, dos turistas. Quer que eu ache ele de novo para conferir?'),
  'wrong-hill': tel('hill', 'The face I saw is the one I made up. It is here on the paper. So he exists? Then I am going to the window with my sketchbook, in case he comes by.', 'O rosto que eu vi é o que eu inventei, está aqui no papel. Então ele existe? Vou para a janela com o caderno, quem sabe ele passa.'),
  astray: team('We had already taken off to fetch that person, and the town was left waiting. We are turning back. That is five minutes lost.', 'Já tínhamos decolado para buscar essa pessoa, e a cidade ficou esperando. Estamos voltando. Foram cinco minutos perdidos.'),
  'astray-air': team('We were already in the air to fetch that person. We are turning back. The line does not end there.', 'Já estávamos no ar para buscar essa pessoa. Estamos voltando. A linha não acaba ali.'),
  'no-change': plane('No change. He has not slowed down at all.', 'Nada mudou. Ele não diminuiu nem um pouco.'),
  archive: desk('I rang the last telephone on the line myself. Ivone Prado, at the lighthouse. Today she had an old roll of film developed, and one of the photos has a pale speck on a mountain slope. The speck is him.', 'Eu mesmo liguei para o último telefone da linha. Ivone Prado, do farol. Hoje ela mandou revelar um filme antigo, e numa das fotos tem um pontinho claro na encosta da serra. O pontinho é ele.'),
  call: desk('Ivone rang back. She wanted to take the car and run. But if she moves, the line moves with her.', 'Ivone ligou de volta. Queria pegar o carro e fugir. Só que, se ela andar, a linha anda junto.'),
  copy: desk('The archive printed Ivone’s photo so that a machine could check it. It came to your table in an envelope, face down. Nobody in this room has to look at it.', 'O arquivo imprimiu a foto de Ivone para uma máquina conferir. Ela veio para a sua mesa dentro de um envelope, virada para baixo. Ninguém nesta sala precisa olhar.'),
  kept: desk('Thank you. You would be surprised how many people turn it over.', 'Obrigado. Você não imagina quanta gente vira.'),
  where: team('We are flying to the lighthouse. Where do you want us to wait for him?', 'Estamos voando para o farol. Onde você quer que a gente espere por ele?'),
  tall: desk('He is almost two metres forty, and at a run he goes through walls. But Ivone’s door is two metres, and she will leave it open. To come in, he has to stop and bend down.', 'Ele tem quase dois metros e quarenta e, correndo, atravessa parede. Mas a porta de Ivone tem dois metros e vai ficar aberta. Para entrar, ele tem que parar e se abaixar.'),
  bridge: team('We will be on the bridge, facing him.', 'Vamos ficar na ponte, de frente para ele.'),
  side: team('We will be on the side of the road, on the straight.', 'Vamos ficar na beira da estrada, na reta.'),
  door: team('We will be next to the door, facing the wall. Nobody looks. We only listen.', 'Vamos ficar ao lado da porta, virados para a parede. Ninguém olha. A gente só escuta.'),
  hurry: team('We land in a few minutes. Tell us where to wait.', 'A gente pousa em poucos minutos. Diga onde esperar.'),
  // the end
  light: plane('I can see the lighthouse. Tell the team to get the bag ready.', 'Já vejo o farol. Mande a equipe preparar o saco.'),
  ready: team('The bag is open. While he runs, nobody can reach his head. Say “now” when the steps stop.', 'O saco está aberto. Com ele correndo, ninguém alcança a cabeça. Diga “agora” quando os passos pararem.'),
  slow: plane('He is slowing down. Thirty-five an hour, the slowest anybody has measured. He is on the road to the house.', 'Está diminuindo. Trinta e cinco por hora, o mais lento que já mediram. Entrou na estrada da casa.'),
  stoop: plane('He stopped at the door. He is bending down.', 'Parou na porta. Está se abaixando.'),
  sat: team('He sat down. I repeat: he sat down. The bag is on, and nobody here is taking it off.', 'Ele se sentou. Repito: ele se sentou. O saco está nele, e ninguém aqui vai tirar.'),
  home: desk('He is back in the cube, walking up and down by the east wall. Ivone calls every morning to ask if the bag is still on.', 'Ele voltou para o cubo e anda para lá e para cá junto da parede leste. Ivone liga toda manhã para perguntar se o saco continua nele.'),
  quiet: plane('Tau-1, answer. Tau-1?', 'Tau-1, responda. Tau-1?'),
  turned: plane('He has turned. He left the line. The new one points to your building.', 'Ele virou. Saiu da linha. A nova aponta para o prédio de vocês.'),
  // the hunt on you, on any page
  'you-sat': team('He sat down. Do not turn around. The bag stays on him, and what you saw stays with you. We are coming in.', 'Ele se sentou. Não vire para trás. O saco fica nele, e o que você viu fica com você. Estamos entrando.'),
  'you-came': desk('Hello? Is anybody still in the room?', 'Alô? Ainda tem alguém na sala?'),
}

export const UI = {
  skip: x('Skip', 'Pular'), stillness: x('There is no camera in the cube. The drawing on top of it is what the floor feels.', 'Não há câmera no cubo. O desenho em cima dele é o que o piso sente.'),
  // a later visit remembers who saw the face
  after: {
    '': x('He is walking by the east wall, like every day.', 'Ele anda junto da parede leste, como todo dia.'),
    her: x('He is walking by the east wall, with the bag on his head. At the lighthouse, Ivone still knows what she saw.', 'Ele anda junto da parede leste, com o saco na cabeça. No farol, Ivone ainda sabe o que viu.'),
    you: x('He is walking by the east wall, like every day. You have seen his face, and that does not wear off.', 'Ele anda junto da parede leste, como todo dia. Você já viu o rosto dele, e isso não passa.'),
    'you-bag': x('He is walking by the east wall, with the bag on his head. You have seen his face. The bag did not change that.', 'Ele anda junto da parede leste, com o saco na cabeça. Você já viu o rosto dele. O saco não mudou isso.'),
  },
  again: x('Go back to that afternoon', 'Voltar àquela tarde'), out: x('Watch him get out', 'Ver a fuga'),
  // the telephone was put down, and the hunt with it
  hung: x('You hung up at {h}. Everything is where you left it.', 'Você desligou às {h}. Está tudo onde você deixou.'),
  resume: x('Pick up where you left off, at {h}', 'Continuar de onde parou, às {h}'),
  anew: x('Start over from {h} and lose this game', 'Começar de novo às {h} e perder esta partida'),
  tap: x('Choose a town on the map', 'Escolha uma cidade no mapa'),
  phones: x('Call along the line', 'Ligar para quem está na linha'), envelope: x('The envelope', 'O envelope'), plan: x('Show them where to wait', 'Mostrar onde esperar'), planOk: x('Change where they wait', 'Mudar onde esperam'),
  prep: x('Get the bag ready', 'Preparar o saco'), now: x('The bag, now', 'O saco, agora'), hold: x('Wait for the steps to stop', 'Espere os passos pararem'),
  quit: x('Hang up', 'Desligar o rádio'), plane: x('Back to the plane', 'Voltar ao avião'),
  // the map
  map: x('The map', 'O mapa'), needs: x('takes', 'leva'), min: x('min', 'min'), there: x('he arrives at', 'ele chega às'), going: x('people leaving', 'gente saindo'), empty: x('empty', 'vazia'), through: x('he went through', 'ele já passou'),
  who: x('Somebody', 'Alguém'), highway: x('highway', 'rodovia'), river: x('river', 'rio'), raining: x('rain at', 'chuva às'), cube: x('the cube', 'o cubo'), end: x('Ponta do Sal', 'Ponta do Sal'), you: x('You', 'Você'),
  // the telephones
  whoH: x('Who saw his face?', 'Quem viu o rosto dele?'), whoP: x('What was each of them doing at {h}?', 'O que cada pessoa estava fazendo às {h}?'), ring: x('Ringing…', 'Chamando…'),
  it: x('This one saw his face', 'Esta pessoa viu o rosto'), bye: x('Thank them and hang up', 'Agradecer e desligar'), sorry: x('“Do not look. That was our mistake.”', '“Não olhe. O erro foi nosso.”'), other: x('Another telephone', 'Outro telefone'), turnIt: x('“Turn the photo face down”', '“Vire a foto para baixo”'), passed: x('he went past', 'ele já passou'),
  // the envelope
  peelAsk: x('The photo is face down. The goggles would blur his face, but a fraction of a second after your eyes. If you turn it over, two people will have seen him. He leaves the line and comes to you first, on every page of this place. It takes about four minutes, and you can end it whenever you like.', 'A foto está virada para baixo. Os óculos borrariam o rosto, mas uma fração de segundo depois dos seus olhos. Se você virar, serão duas pessoas que viram. Ele sai da linha e vem primeiro até você, em todas as páginas deste lugar. Leva uns quatro minutos, e dá para encerrar quando quiser.'),
  peelLater: x('The photo is face down. The bag calms him, but it does not protect anybody who looks. If you turn it over, he gets up and comes to you, on every page of this place. It takes about four minutes, and you can end it whenever you like.', 'A foto está virada para baixo. O saco acalma ele, mas não protege quem olha. Se você virar, ele se levanta e vem até você, em todas as páginas deste lugar. Leva uns quatro minutos, e dá para encerrar quando quiser.'),
  peelYes: x('Turn it over', 'Virar a foto'), peelNo: x('Leave it face down', 'Deixar virada para baixo'), verso: x('Mountains, 1998', 'Serra, 1998'),
  saw: x('The goggles blurred his face, a fraction of a second after your eyes. You have seen it.', 'Os óculos borraram o rosto, uma fração de segundo depois dos seus olhos. Você viu.'),
  // the plan of the house
  planH: x('The end of the line', 'O fim da linha'), planP: x('He will come up this road. Where does Tau-1 wait with the bag?', 'Ele vem por esta estrada. Onde Tau-1 espera com o saco?'),
  spots: { bridge: x('On the bridge, facing him', 'Na ponte, de frente'), road: x('Beside the road', 'Na beira da estrada'), door: x('Next to the door, facing the wall', 'Ao lado da porta, virados para a parede') },
  // the notes
  back: x('Go back to {h}', 'Voltar às {h}'),
  lost: {
    town: x('{t} still had people in it', '{t} ainda tinha gente'),
    none: x('He went into town at {h} and the lights were still on. People went to their windows to see what the noise was. Nobody had been sent there.', 'Ele entrou na cidade às {h} e as luzes ainda estavam acesas. As pessoas foram à janela ver que barulho era aquele. Ninguém tinha sido mandado para lá.'),
    part: x('He went into town at {h}, with half the people still on their way out, and some of them looked back. The helicopters were sent there too late.', 'Ele entrou na cidade às {h}, com metade das pessoas ainda de saída, e algumas olharam para trás. Os helicópteros foram mandados tarde demais.'),
    wet: x('He went into town at {h}. When the helicopters were sent there, it was already raining, and they cannot land in the rain. That town had to be done before {r}.', 'Ele entrou na cidade às {h}. Quando os helicópteros foram mandados para lá, já chovia, e com chuva eles não pousam. Era preciso esvaziar essa cidade antes das {r}.'),
    astray: x('They also left the town waiting for {m} minutes, to go after people who never saw his face.', 'E ainda deixaram a cidade esperando por {m} minutos, para ir atrás de quem não viu o rosto.'),
    left: x('Everybody who looked is one more line on the map. The square is dark now, and nobody answers the radio there.', 'Cada pessoa que olhou é mais uma linha no mapa. A praça agora está escura, e ninguém atende o rádio de lá.'),
    bridge: x('The bridge is quiet', 'A ponte ficou em silêncio'), bridgeP: x('The team waited facing him. Whoever faces him sees his face. Their lamp is still on, on the ground, and nobody answers the radio.', 'A equipe esperou de frente para ele. Quem fica de frente vê o rosto. A lanterna deles continua acesa no chão, e ninguém atende o rádio.'),
    road: x('He went past them', 'Ele passou por eles'), roadP: x('The team heard the steps, and he was already gone. While he runs, nobody can reach his head. He has to be standing still, and lower down.', 'A equipe ouviu os passos e ele já tinha passado. Com ele correndo, ninguém alcança a cabeça. Ele precisa estar parado, e mais baixo.'),
    nobody: x('Nobody was waiting for him', 'Ninguém esperava por ele'), nobodyP: x('The team flew over the lighthouse without knowing where to land, and he arrived first.', 'A equipe ficou voando sobre o farol sem saber onde descer, e ele chegou antes.'),
    early: x('The bag came too early', 'O saco veio cedo demais'), earlyP: x('He was still running. He knocked the bag out of their hands and did not stop. Say it only when the steps stop.', 'Ele ainda corria. Derrubou o saco da mão deles e não parou. Dê a ordem só quando os passos pararem.'),
    late: x('Nobody said “now”', 'Ninguém disse “agora”'), lateP: x('He stopped at the door and bent down. The team was facing the wall, waiting for your order, and then he was inside.', 'Ele parou na porta e se abaixou. A equipe estava virada para a parede, esperando a sua ordem, e então ele já estava dentro.'),
    nobag: x('The bag was still folded', 'O saco ainda estava dobrado'), nobagP: x('He stopped at the door and bent down. The team was waiting for you to tell them to get the bag ready, and then he was inside.', 'Ele parou na porta e se abaixou. A equipe esperava você mandar preparar o saco, e então ele já estava dentro.'),
    after: x('Minutes later he was sitting on the kitchen floor, calm, and the bag went on with no trouble at all. By then it was no use to Ivone.', 'Minutos depois, ele estava sentado no chão da cozinha, quieto, e o saco entrou sem esforço nenhum. Para Ivone, já não servia.'),
  },
  won: { h: x('He sat down', 'Ele se sentou'), p: x('Ivone was in the kitchen, with her back to the open door. She heard the steps stop and somebody say “now”. With the bag on his head he went quiet, and he lets them lead him to the truck.', 'Ivone estava na cozinha, de costas para a porta aberta. Ouviu os passos pararem e alguém dizer “agora”. Com o saco na cabeça, ele ficou quieto e deixa que o levem até o caminhão.'), log: x('Written on the map', 'Escrito no mapa'), sat: x('sat down', 'sentou'), take: x('Take him back to the cube', 'Levar ele de volta ao cubo'),
    homeH: x('Back in the cube', 'De volta ao cubo'), homeP: x('The bag calmed him. It did not take away what Ivone saw, and she knows it. For as long as the bag stays there, he walks by the east wall and goes nowhere.', 'O saco acalmou ele. O que Ivone viu continua visto, e ela sabe disso. Enquanto o saco estiver ali, ele anda junto da parede leste e não vai a lugar nenhum.'), homeQ: x('The envelope is still on your table, closed.', 'O envelope continua na sua mesa, fechado.'), burn: x('Burn the envelope', 'Queimar o envelope') },
  // when he is coming to you
  coming: x('He is coming to you', 'Ele vem até você'), comingP: x('You saw his face. Less than a second is enough. The line on the map turned, and now it ends in this room. Take the distance with you: it is at the foot of every page.', 'Você viu o rosto dele. Menos de um segundo já basta. A linha do mapa virou e agora termina nesta sala. A distância vai junto com você, no pé de todas as páginas.'), leave: x('Leave the room', 'Sair da sala'),
  still: x('The plane is sending one still photo every few seconds.', 'O avião está mandando uma foto parada a cada poucos segundos.'),
  // he got to somebody
  glass: x('The plane’s picture went dark. In the glass you can see the door behind you.', 'A imagem do avião apagou. No vidro dá para ver a porta atrás de você.'),
  inHouse: x('Ivone’s kitchen, seen from inside, at night. A pale, very thin figure, much taller than the door, bends down to fit through it. His head hangs, his arms almost reach the floor, and one hand holds the frame. His face cannot be seen.', 'A cozinha de Ivone vista de dentro, à noite. Uma figura pálida e muito magra, bem mais alta que a porta, se abaixa para caber nela. A cabeça pende, os braços quase tocam o chão e uma das mãos segura o batente. Não dá para ver o rosto.'),
  inDesk: x('The door behind you, reflected in the dark glass. A pale, very thin figure, much taller than the door, bends down to fit through it. His head hangs, his arms almost reach the floor, and one hand holds the frame. His face cannot be seen.', 'A porta atrás de você, refletida no vidro escuro. Uma figura pálida e muito magra, bem mais alta que a porta, se abaixa para caber nela. A cabeça pende, os braços quase tocam o chão e uma das mãos segura o batente. Não dá para ver o rosto.'),
  noGl: x('The plane’s picture did not come through. The map and the radio still work.', 'A imagem do avião não chegou. O mapa e o rádio continuam funcionando.'),
  picture: x('View from the plane, above and behind him: a pale, very tall figure running away in a straight line. Only his back can be seen.', 'Vista do avião, por cima e por trás: uma figura pálida, muito alta, correndo em linha reta. Só se veem as costas.'),
}

export const HERE = [
  x('Somebody saw the face of SCP-096 without knowing it, and he is running to that person. You work from the control room, with a plane, a map, a telephone and a team.', 'Alguém viu o rosto do SCP-096 sem saber, e ele está correndo até essa pessoa. Você trabalha da sala de controle, com um avião, um mapa, um telefone e uma equipe.'),
  x('Tap the towns on the map to empty them before he goes through. Call the four telephones on the line, listen to what each person was doing at the minute he began to scream, and say who saw him. If you point at somebody who did not, the helicopters leave the town to fetch them.', 'Toque nas cidades do mapa para esvaziar antes que ele passe. Ligue para os quatro telefones da linha, escute o que cada pessoa fazia no minuto em que ele começou a gritar e diga quem viu. Se você apontar quem não viu, os helicópteros largam a cidade para ir buscar essa pessoa.'),
  x('Then show the team where to wait, have the bag prepared, and give the order when his steps stop. If something goes wrong, you go back to the moment that decided it.', 'Depois mostre à equipe onde esperar, mande preparar o saco e dê a ordem quando os passos dele pararem. Se algo der errado, você volta ao momento que decidiu aquilo.'),
  x('Once you have sent the team or made a call, you can leave the room: he keeps running, and a bar at the foot of every page says what is missing. “End this” stops everything. “Hang up” keeps your game for when you come back.', 'Depois de mandar a equipe ou fazer uma ligação, você pode sair da sala: ele continua correndo, e uma barra no pé de cada página diz o que falta. “Encerrar” para tudo. “Desligar o rádio” guarda a partida para quando você voltar.'),
]
export const FILE = {
  about: [
    x('A pale figure 2.38 metres tall, very thin, with arms a metre and a half long. His jaw opens four times wider than a person’s. His eyes have no colour.', 'Uma figura pálida de 2,38 metros, muito magra, com braços de um metro e meio. O maxilar abre quatro vezes mais que o de uma pessoa. Os olhos não têm cor.'),
    x('He is calm almost all day and walks by the east wall of the cell. If anyone sees his face, in person, on video or in a photo, he covers it, screams and cries. A minute or two later he starts running to that person, and he knows where they are. A drawing does not do it. The slowest he has been measured is 35 km/h, and the speed seems to depend on the distance. Nothing has ever stopped him on the way.', 'Ele passa quase o dia todo tranquilo, andando junto da parede leste da cela. Se alguém vê o rosto, ao vivo, em vídeo ou em foto, ele se cobre, grita e chora. Um ou dois minutos depois, começa a correr até essa pessoa, e sabe onde ela está. Desenho não conta. O mais lento que já mediram foi 35 km/h, e a velocidade parece depender da distância. Nada jamais o parou no caminho.'),
    x('In one incident he broke out because of a landscape photo with four pixels of him in the background. The person never noticed. Three towns on his way were emptied, and a truck was turned over on a highway. The team wore goggles that recognise his face and blur it, but the chip takes a fraction of a second, and that was enough. The report ends by revealing that the researcher in charge helped cause the breach, so that killing 096 would be approved.', 'Num dos incidentes, ele escapou por causa de uma foto de paisagem com quatro pixels dele no fundo. A pessoa nem percebeu. Três cidades do caminho foram esvaziadas, e um caminhão foi virado numa rodovia. A equipe usava óculos que reconhecem o rosto e borram, mas o chip leva uma fração de segundo, e bastou. O relatório termina revelando que o pesquisador responsável ajudou a causar a fuga, para que aprovassem a morte do 096.'),
  ],
  contain: [
    x('An airtight steel cube, five metres a side. Every week, someone looks for cracks and holes.', 'Um cubo de aço vedado, com cinco metros de lado. Toda semana, alguém procura trincas e furos.'),
    x('No cameras or optical devices inside. Pressure sensors and lasers say whether he is still there. Photos and videos are forbidden.', 'Nenhuma câmera ou aparelho óptico lá dentro. Sensores de pressão e lasers dizem se ele ainda está ali. Fotos e vídeos são proibidos.'),
    x('When he was first caught, he sat down once a bag was over his head. Everyone who had seen his face was already dead. The file does not say the bag saves anybody.', 'Na primeira captura, ele se sentou quando puseram um saco na cabeça dele. Quem tinha visto o rosto já estava morto. A ficha não diz que o saco salve alguém.'),
  ],
}
export const OURS = x('The snow around the cube, the control room, the towns, the lighthouse, Ivone and the other three telephones, the times and the distances were made up by SCPVerse, and one second here is a minute out there. Also ours: that an open door makes him stop and bend down, that the bag comes in time, that he keeps it on in the cube, and that he goes first to whoever looked last. The file says that drawings do not set him off. That his back and his scream do not is what we take from the interview with the captain who first caught him. The steel that swells and tears, the four pixels nobody noticed and the emptied towns come from the report on Incident 096-1-A, also by Dr Dan. In the report nobody covers him in time: the bag goes on only after he is done.', 'A neve em volta do cubo, a sala de controle, as cidades, o farol, Ivone e os outros três telefones, os horários e as distâncias são criação do SCPVerse, e um segundo aqui é um minuto lá fora. Também são nossos: a porta aberta que faz ele parar e se abaixar, o saco que chega a tempo, ele continuar com o saco no cubo e ir primeiro até quem olhou por último. A ficha diz que desenho não conta. Que as costas e o grito também não contam, nós tiramos da entrevista com o capitão que pegou ele pela primeira vez. O aço que incha e se rasga, os quatro pixels que ninguém notou e as cidades esvaziadas vêm do relatório do Incidente 096-1-A, também de Dr Dan. No relatório, ninguém cobre ele a tempo: o saco só entra depois que ele terminou.')
