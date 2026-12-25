// SCP-1000: every word on the page. The voices are in pesquisa/falas/1000.json, with the same texts.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

/** boy: the intern of the cutting room, about 22 · dir: Director Jones, in a letter */
export type Who = 'boy' | 'dir'
export const LINES = {
  cast: { by: 'boy', ...x('Real evidence, just in. We spoil it until it’s funny. Stick the trainer on the heel.', 'Chegou prova de verdade. A gente estraga até ficar engraçada. Põe o tênis no calcanhar.') },
  castShoe: { by: 'boy', ...x('Size eleven. That’s my brother-in-law.', 'Quarenta e quatro. É o número do meu cunhado.') },
  castTag: { by: 'boy', ...x('A price tag. Now it’s from a joke shop.', 'Etiqueta de preço. Agora veio da loja de fantasia.') },
  stamp: { by: 'boy', ...x('That’ll do. Stamp it and it goes on the telly.', 'Está bom. Carimba, que ela vai para a televisão.') },
  photo: { by: 'boy', ...x('They got the big fellow from behind. Stick the zip on. Nobody asks anything after a zip.', 'Pegaram o grandão de costas. Põe o zíper. Com zíper ninguém pergunta mais nada.') },
  eye: { by: 'boy', ...x('I look with one eye. The file says he can kill you that way. This is half the risk.', 'Eu olho com um olho só. A ficha diz que olhar para ele pode matar. Assim é meio risco.') },
  zip: { by: 'boy', ...x('What a fit. You’d say he was born with it.', 'Que caimento. Parece que ele nasceu com zíper.') },
  tag: { by: 'boy', ...x('Hand wash only. Do not wring.', 'Lavar à mão. Não torcer.') },
  watch: { by: 'boy', ...x('The big fellow has a bus to catch.', 'O grandão tem hora marcada.') },
  plug: { by: 'boy', ...x('A cable coming out of him. Now he’s a funfair robot.', 'Um fio saindo dele. Agora é robô de parque.') },
  sign: { by: 'boy', ...x('There. He’s only looking for reception.', 'Pronto. Ele só está procurando a recepção.') },
  tape: { by: 'boy', ...x('Somebody recorded this in the woods. Turn the knob until it sounds silly.', 'Gravaram isto no mato. Gira o botão até ficar ridículo.') },
  tapeMid: { by: 'boy', ...x('Funny. At that speed it sounds like my aunt on the phone.', 'Engraçado. Nessa velocidade parece a minha tia no telefone.') },
  hen: { by: 'boy', ...x('A chicken. Lovely. No reporter goes after a chicken.', 'Galinha. Perfeito. Repórter não vai atrás de galinha.') },
  hand: { by: 'boy', ...x('That one. I don’t know where you’d put it on that one.', 'Esse aí. Esse aí eu não sei onde a gente põe.') },
  hZip: { by: 'boy', ...x('It slid off. There’s no back here to stick it on.', 'Escorregou. Aqui não tem costas para colar.') },
  hWatch: { by: 'boy', ...x('Now the big fellow looks like he’s been waiting a long time.', 'Agora parece que o grandão está esperando há muito tempo.') },
  hTag: { by: 'boy', ...x('It looks like a name badge. As if he had a name.', 'Ficou parecendo crachá. Como se ele tivesse nome.') },
  hPlug: { by: 'boy', ...x('Now he looks like he’s trying to call somebody.', 'Agora parece que ele está tentando ligar para alguém.') },
  hSign: { by: 'boy', ...x('“Vacancy.” Now he looks like he’s asking for a room.', '“Há vagas.” Agora parece que ele está pedindo um quarto.') },
  up: { by: 'boy', ...x('The big fellow has his hand up. Does he want to say something?', 'O grandão está com a mão levantada. Está pedindo a palavra?') },
  mail: { by: 'boy', ...x('Wait. A letter from the director. It’s for this table.', 'Espera. Carta da direção. É para esta mesa.') },
  dir1: { by: 'dir', ...x('You work at the cutting table, so you need to know. There is no disease. Look as long as you like.', 'Você trabalha na mesa de corte, então precisa saber. Não há doença nenhuma. Pode olhar quanto quiser.') },
  dir2: { by: 'dir', ...x('They are not clever animals either. They think as well as you do. As well as I do.', 'Eles também não são bichos espertos. Pensam tão bem quanto você. Tão bem quanto eu.') },
  dir3: { by: 'dir', ...x('You laugh because we paid for the joke: the comedies, the gorilla suits, the false footprints. We made up the nickname too, in 1958.', 'Você ri porque nós pagamos pela piada: as comédias, as fantasias de gorila, as pegadas falsas. O apelido também é nosso, de 1958.') },
  dir4: { by: 'dir', ...x('The night was theirs, and so were the cities, grown out of living things. We took it all in one day. They say every flower opened that day. Then we wiped our own memory.', 'A noite era deles, e as cidades também, feitas de coisas vivas. Nós tomamos tudo em um dia. Contam que nesse dia todas as flores abriram. Depois apagamos a nossa própria memória.') },
  dir5: { by: 'dir', ...x('They are remembering. And they are trying to talk to us.', 'Eles estão lembrando. E estão tentando falar com a gente.') },
  every: { by: 'boy', ...x('I laughed at every one of them.', 'Eu ri de todas.') },
  this: { by: 'boy', ...x('And this one? Stamp or drawer?', 'E essa aqui? Carimbo ou gaveta?') },
  bare: { by: 'boy', ...x('With nothing stuck on it, the director won’t let it go on air.', 'Sem nada colado, a direção não deixa ir ao ar.') },
  laughed: { by: 'boy', ...x('They laughed. He still has his hand up.', 'Riram. O grandão continua com a mão levantada.') },
  drawer: { by: 'boy', ...x('There are more in here. Whoever had this table before you was keeping them.', 'Tem mais dessas aqui. Quem trabalhou nesta mesa antes de você já guardava.') },
  twigs: { by: 'boy', ...x('I sent the twigs in the photo to be translated. This came back.', 'Mandei traduzir os gravetos da foto. Voltou isto.') },
  neg: { by: 'boy', ...x('We still have the negative. And his hand.', 'Ficou o negativo. E a mão dele.') },
  again: { by: 'boy', ...x('Another envelope for you. Only twigs this time. There’s nothing to spoil.', 'Mais um envelope para você. Só gravetos, desta vez. Não tem o que estragar.') },
  againNo: { by: 'boy', ...x('No envelope today. They come one at a time.', 'Hoje não veio envelope. Chega um de cada vez.') },
  fits: { by: 'boy', ...x('They fit together. It’s all the same clearing.', 'Uma encaixa na outra. É tudo a mesma clareira.') },
  read: { by: 'boy', ...x('That one I can read without a translator.', 'Essa eu leio sem tradutor.') },
  half: { by: 'boy', ...x('You left this one half done.', 'Essa você deixou pela metade.') },
} satisfies Record<string, { by: Who } & Text>
export type Say = keyof typeof LINES

export type Prop = 'shoe' | 'zip' | 'tag' | 'watch' | 'plug' | 'sign'
export const PROP: Record<Prop, Text> = {
  shoe: x('Trainer', 'Tênis'),
  zip: x('Zip', 'Zíper'),
  tag: x('Label', 'Etiqueta'),
  watch: x('Watch', 'Relógio'),
  plug: x('Plug', 'Tomada'),
  sign: x('Motel sign', 'Placa'),
}
/** What each thing turned into, in words: for the envelope at the end. */
export const WITH: Record<Prop, Text> = {
  shoe: x('a trainer', 'um tênis'),
  zip: x('a zip', 'um zíper'),
  tag: x('a label', 'uma etiqueta'),
  watch: x('a wristwatch', 'um relógio de pulso'),
  plug: x('a plug', 'uma tomada'),
  sign: x('a motel sign', 'uma placa de motel'),
}

/** The file on the wall, and what the visitor's pencil leaves of it. */
export const SHEET: { l: Text; fix: Text }[] = [
  { l: x('Looking at one can kill on the spot.', 'Olhar para um deles pode matar na hora.'), fix: x('it can’t', 'não mata') },
  { l: x('Intelligence: that of a chimpanzee.', 'Inteligência: a de um chimpanzé.'), fix: x('ours', 'a nossa') },
  { l: x('The public made up the name and the jokes.', 'O povo inventou o apelido e as piadas.'), fix: x('we did', 'fomos nós') },
  { l: x('A disease killed nearly all of them, more than 10,000 years ago.', 'Uma doença matou quase todos, há mais de 10 mil anos.'), fix: x('that was us too', 'também fomos nós') },
]
/** The message of the twigs, in our own words. */
export const SAID: Text[] = [
  x('You are already forgiven.', 'Vocês já estão perdoados.'),
  x('You can still choose. One day you can’t.', 'Ainda podem escolher. Um dia, não mais.'),
  x('Open the door for us.', 'Abram a porta para nós.'),
]
/** What five strips of twigs say, once they lie together. */
export const CLEAR: Record<'en' | 'pt-BR', [string, string]> = { en: ['THERE IS', 'STILL TIME'], 'pt-BR': ['AINDA DÁ', 'TEMPO'] }

export const T = {
  h: x('Bigfoot', 'Pé-grande'),
  sub: x('Cutting room, 1974', 'Sala de montagem, 1974'),
  clip: [x('Seen again behind the petrol station', 'Visto de novo atrás do posto'), x('Suit for sale, one careful owner', 'Vende-se fantasia, usada só uma vez')],
  clipPrice: x('Footprint kit, only 3.99', 'Kit de pegadas, 3,99'),
  sheet: x('SCP-1000 · file', 'SCP-1000 · ficha'),
  cross: x('Read the letter and cross out what it denies.', 'Leia a carta e risque o que ela desmente.'),
  strike: x('Cross out: {l}', 'Riscar: {l}'),
  struck: x('{l} Crossed out. In pencil: {f}.', '{l} Riscado. A lápis: {f}.'),
  tray: x('Things to stick on', 'Coisas para colar'),
  many: x('{n} things', '{n} coisas coladas'),
  put: x('{p}: stick it on. You can also drag it onto the evidence', '{p}: colar. Também dá para arrastar até a prova'),
  off: x('{p}: take it off', '{p}: descolar'),
  pull: x('Pull the zip down his back', 'Puxe o zíper pelas costas'),
  pullA: x('Zip. Pull it down his back, with the arrow keys or Enter', 'Zíper. Puxe pelas costas, com as setas ou Enter'),
  stamp: x('Stamp', 'Carimbar'),
  stampA: x('Stamp: it goes on television', 'Carimbar: vai para a televisão'),
  ink: x('GOOD TO AIR', 'PODE IR AO AR'),
  drawer: x('Drawer', 'Gaveta'),
  drawerA: x('Keep the photograph in the drawer', 'Guardar a foto na gaveta'),
  letter: x('Open the letter', 'Abrir a carta'),
  to: x('For the cutting table', 'Para a mesa de corte'),
  sign: x('Jones, director', 'Jones, direção'),
  fold: x('Fold the letter', 'Dobrar a carta'),
  knob: x('Speed of the tape. Turn it, or use the arrow keys', 'Velocidade da fita. Gire, ou use as setas'),
  srTape: x('On the light table: a tape recorder, playing something low and slow.', 'Na mesa de luz: um gravador, tocando algo grave e lento.'),
  slow: x('slow', 'devagar'),
  fast: x('fast', 'rápido'),
  heard: [
    x('something low, far away', 'algo grave, ao longe'),
    x('it speaks, stops, and waits. Then it speaks again', 'fala, para e espera. Depois fala de novo'),
    x('faster than any animal', 'mais rápido que qualquer bicho'),
    x('a chicken', 'uma galinha'),
  ],
  trans: x('Translation', 'Tradução'),
  next: x('Put it away', 'Guardar a tradução'),
  palm: x('Put your hand on his', 'Pôr a mão na mão dele'),
  hold: x('Hold it there', 'Deixe a mão ali'),
  lab: x('SCP-1000, photograph 4', 'SCP-1000, foto 4'),
  kept: x('In the drawer, with nothing stuck on it.', 'Na gaveta, sem nada colado.'),
  keptW: x('In the drawer, with {p} on it.', 'Na gaveta, com {p}.'),
  aired: x('On television, with {p} on it. The audience laughed.', 'Foi ao ar com {p}. A plateia riu.'),
  warm: x('The glass was warm under your hand.', 'O vidro estava quente debaixo da sua mão.'),
  open: x('Open the next envelope', 'Abrir o próximo envelope'),
  place: x('Twigs, photograph {n} of 5. Put it with the others', 'Gravetos, foto {n} de 5. Pôr junto das outras'),
  redo: x('Go back to the first evidence', 'Voltar à primeira prova'),
  lock: x('The rest of this file came in the director’s letter.', 'O resto desta ficha veio na carta da direção.'),
  srCast: x('On the light table: a plaster footprint longer than the 45 centimetre ruler. Five toes, a deep heel, lines of skin.', 'Na mesa de luz: uma pegada em gesso, mais comprida que a régua de 45 centímetros. Cinco dedos, calcanhar fundo, linhas de pele.'),
  srShoe: x('Now the heel has the tread of a trainer on it, size 11.', 'Agora o calcanhar tem a sola de um tênis, número 44.'),
  srBack: x('A blurred photograph at night: somebody very tall and covered in hair, from behind, standing between the trees with one hand on a trunk.', 'Foto tremida, à noite: alguém muito alto, coberto de pelos, de costas, parado entre as árvores, com a mão num tronco.'),
  srZip: x('The same photograph, now of a man in a hairy suit with a zip down the back.', 'A mesma foto, agora de um homem numa fantasia peluda com zíper nas costas.'),
  srHand: x('A sharp photograph: somebody with grey hair, kneeling, facing the camera, one open hand raised. On the ground, three rows of twigs.', 'Foto nítida: alguém de pelo grisalho, de joelhos, de frente para a câmera, com a mão aberta erguida. No chão, três fileiras de gravetos.'),
  srTv: x('On the television, the audience laughs.', 'Na televisão, a plateia ri.'),
  srFlower: x('In the dry pot on the window, a flower has opened.', 'No vaso seco da janela, uma flor abriu.'),
  srNeg: x('The negative, over the light: his hand, open.', 'O negativo, sobre a luz: a mão dele, aberta.'),
  srWarm: x('Under your hand the negative turns into the photograph.', 'Debaixo da sua mão, o negativo vira a foto.'),
  srStrip: x('A strip of ground at night, covered in twigs. {n} of 5.', 'Uma faixa de chão à noite, coberta de gravetos. {n} de 5.'),
  srRead: x('The twigs of the five photographs make letters: {t}.', 'Os gravetos das cinco fotos formam letras: {t}.'),
}

export const HERE: Text[] = [
  x('You work in a cutting room. Drag things onto the evidence until it looks fake, then stamp it.', 'Você trabalha numa sala de montagem. Arraste coisas para cima da prova até ela parecer falsa e carimbe.'),
  x('A tap or Enter on a thing sticks it on by itself, and another one takes it off. The zip is pulled down the back with the finger, the mouse or the down arrow.', 'Um toque ou Enter numa coisa também cola, e outro descola. O zíper se puxa pelas costas com o dedo, o mouse ou a seta para baixo.'),
  x('There is no wrong choice and no clock. If you leave halfway, the same piece of evidence waits for you.', 'Não há escolha errada nem relógio. Se você sair no meio, a mesma prova espera por você.'),
]
export const FILE = {
  about: [
    x('A nocturnal, omnivorous ape, from one and a half to three metres tall, that keeps away from people. It lives on every continent, above all in the northwest of North America and in the Himalayas.', 'Um primata noturno que come de tudo, com um metro e meio a três metros de altura, e que evita gente. Vive em todos os continentes, principalmente no noroeste da América do Norte e no Himalaia.'),
    x('The first half of its file lies twice. It says that looking at one can kill, and that they are as intelligent as chimpanzees. A letter from Director Jones takes both back: there is no such disease, and they are exactly as intelligent as we are.', 'A primeira metade da ficha mente duas vezes. Diz que olhar para um deles pode matar e que a inteligência é a de um chimpanzé. Uma carta de Jones, na direção, desfaz as duas: a doença não existe, e eles são tão inteligentes quanto nós.'),
    x('People laugh at Bigfoot because the Foundation paid for comedies, gorilla suits and false tracks, and planted the nickname in the press in 1958.', 'As pessoas riem do Pé-grande porque a Fundação pagou comédias, fantasias de gorila e pegadas falsas, e plantou o apelido na imprensa em 1958.'),
    x('The letter says that they had a civilisation of living machines long before ours, that humanity destroyed it with its own weapons in a day when every flower is said to have bloomed, and that we then erased our memory of it. They are recovering what they knew. The last message translated so far speaks of forgiveness, of a choice that will not last, and asks to be let back in.', 'A carta conta que eles tiveram uma civilização de máquinas vivas muito antes da nossa. A humanidade a destruiu com as armas deles, num dia em que, dizem, todas as flores abriram, e depois apagou a própria memória. Eles estão recuperando o que sabiam. A última mensagem traduzida fala de perdão, de uma escolha que não dura para sempre e pede para voltarem.'),
  ],
  contain: [
    x('A task force follows every report and every person who looks for them. Witnesses are discredited or made to forget. Physical evidence is collected and, when needed, replaced with a false one.', 'Uma força-tarefa acompanha cada notícia e cada pessoa que procura por eles. Testemunhas são desacreditadas ou perdem a memória do que viram. As provas físicas são recolhidas e, se preciso, trocadas por falsas.'),
    x('Contact with any of them needs the director’s permission.', 'Qualquer contato com um deles precisa da autorização da direção.'),
  ],
}
export const OURS = x('The cutting room and its year, the intern, the things to stick on, the pictures and what they show, the recording, the drawer, the vase, the line about the jokes in the file on the wall and the wording of the letter and of the translation are SCPVerse creations. The article says there were attempts at contact and describes almost none of them.', 'A sala de montagem e o ano, o estagiário, as coisas de colar, as imagens e o que elas mostram, a gravação, a gaveta, o vaso, a linha sobre as piadas na ficha da parede e o texto da carta e da tradução são criação do SCPVerse. A ficha diz que houve tentativas de contato e quase não as descreve.')
