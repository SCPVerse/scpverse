// SCP-1342: every word on the page. The message is told again in our own words; the staff's notes are ours.
import type { Text } from '../../ui/scp-page'
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
import type { PicId } from './scp1342-art'

/** The year the message says it was written in. */
export const WRITTEN = 42412

export const T = {
  h: x('To the makers of music', 'Aos que fazem música'),
  sub: x('A copy of Voyager 1, sent back to us', 'Uma cópia da Voyager 1, mandada de volta para nós'),
  // on the plate that came with the record. The drawings are the ones we sent; the slips are from the bench
  slip: [
    x('Needle on the outer edge.', 'Agulha na borda de fora.'),
    x('One turn: 3.6 seconds. The motor is dead, so use your hand.', 'Uma volta: 3,6 segundos. O motor queimou, então gire com a mão.'),
    x('The first picture is a circle. If it is round, the speed is right.', 'A primeira figura é um círculo. Se está redondo, a velocidade está certa.'),
    x('This map is not ours. They changed it: it points to Gliese 445.', 'Este mapa não é o nosso. Eles trocaram: aponta para Gliese 445.'),
  ],
  down: x('Put the needle on the record', 'Pousar a agulha no disco'),
  up: x('Lift the needle', 'Levantar a agulha'),
  disc: x('The record: turn it with your hand', 'O disco: gire com a mão'),
  hold: x('Hold the record steady', 'Segurar o disco firme'),
  still: x('stopped', 'parado'),
  slow: x('too slow: the picture climbs to the right', 'devagar demais: a figura sobe para a direita'),
  fast: x('too fast: the picture falls to the right', 'depressa demais: a figura cai para a direita'),
  back: x('turning backwards', 'girando ao contrário'),
  right: x('the speed is right, the picture stands straight', 'a velocidade está certa, a figura fica reta'),
  rpm: x('turns a minute', 'voltas por minuto'),
  // pencilled at the edge of the glass, for whoever is stuck
  hint: {
    needle: x('The needle first. It rests above the record.', 'Primeiro a agulha. Ela está em cima do disco.'),
    spin: x('Clockwise, with a finger. Slow: one turn takes 3.6 seconds.', 'Gire o disco no sentido do relógio, uma volta em 3,6 segundos.'),
    fast: x('It falls to the right: too fast. Let the record lose speed.', 'Está caindo para a direita: depressa demais. Deixe o disco perder força.'),
    slow: x('It climbs to the right: too slow. Give the record a push.', 'Está subindo para a direita: devagar demais. Empurre o disco.'),
    back: x('Backwards it only hums. Turn it the way a clock goes.', 'Ao contrário ele só zumbe. Gire no sentido do relógio.'),
    near: x('Nearly. Keep it there.', 'Quase. Mantenha assim.'),
    lift: x('The groove is silent here. Lift the needle.', 'Aqui o sulco fica mudo. Levante a agulha.'),
    again: x('There is still one picture. Put the needle back.', 'Ainda falta uma figura. Pouse a agulha de novo.'),
    heavy: x('This stretch is badly cut, and it drags. Keep pushing.', 'Este trecho foi mal gravado e pesa. Continue empurrando.'),
    firm: x('This one comes apart if the hand lets go.', 'Esta se desfaz se a mão largar.'),
    calmHold: x('Press the record and hold it. The rest it does by itself.', 'Aperte o disco e segure. O resto ele faz sozinho.'),
  },
  next: x('Go on', 'Continuar'),
  doc: x('Document in English. There are 54 more, in the languages of our own greetings.', 'Documento em português. Há mais 54, nas línguas das nossas próprias saudações.'),
  sleeve: x('Play slowly. Keep away from the antenna.', 'Tocar devagar. Não levar para perto da antena.'),
  cardH: x('There is a blank card in the sleeve.', 'Dentro do envelope há um cartão em branco.'),
  cardP: x('Nothing can be transmitted from here, not even an answer. If you want to write one to them, it stays with the record.', 'Daqui nada pode ser transmitido, nem uma resposta. Se quiser escrever uma para eles, ela fica guardada com o disco.'),
  cardL: x('A line for them', 'Uma linha para eles'),
  cardBlank: x('Leave it blank and put the record away', 'Deixar em branco e guardar o disco'),
  cardKeep: x('Put the card in with the record', 'Guardar o cartão com o disco'),
  cardStay: x('What you write stays on this device.', 'O que você escreve fica só neste aparelho.'),
  put: x('Put the sleeve in the open drawer', 'Pôr o envelope na gaveta aberta'),
  putShort: x('To the drawer', 'Para a gaveta'),
  label: x('Written in the year 42,412.', 'Escrito no ano 42.412.'),
  left: x('{n} years from now.', 'Faltam {n} anos.'),
  blank: x('blank card', 'cartão em branco'),
  yours: x('Your card', 'O seu cartão'),
  other: x('Listen to the other side', 'Ouvir o outro lado'),
  first: x('Listen to the first side', 'Ouvir o primeiro lado'),
  op: x('Radio telescope, night shift', 'Radiotelescópio, turno da noite'),
  quiet: x('{d}. Gliese 445: quiet.', '{d}. Gliese 445: quieta.'),
  drawers: [x('Resistors', 'Resistores'), x('Fuses', 'Fusíveis'), x('Crystals', 'Cristais'), x('Valves', 'Válvulas'), x('Relays', 'Relés'), x('Aerials', 'Antenas'), x('Plugs', 'Plugues'), x('Lamps', 'Lâmpadas'), x('Needles', 'Agulhas')],
}

/** Pencilled under each print by whoever works at the bench. */
export const CAPS: Record<PicId, Text> = {
  star: x('Round. This is their star.', 'Redonda. É a estrela deles.'),
  player: x('One of them, two metres tall: three legs, three arms, three beaks. It is playing with a bow, as we do.', 'Um deles, com dois metros: três pernas, três braços, três bicos. Toca com um arco, como nós.'),
  street: x('A street full of people. 82 in every 100 pictures on the record are of their daily life.', 'Uma rua cheia de gente. De cada 100 figuras do disco, 82 mostram a vida deles.'),
  after: x('Their world from outside. Everything they built in orbit is broken or abandoned.', 'O mundo deles visto de fora. Tudo o que construíram em órbita está quebrado ou abandonado.'),
  ring: x('The last picture. A ship is heading for a broken ring, with an opening two kilometres wide.', 'A última figura. Uma nave vai para um anel quebrado, com dois quilômetros de abertura.'),
  grow: x('The same people at four ages. The rule at the side tells their size.', 'O mesmo povo em quatro idades. A régua ao lado diz o tamanho.'),
  field: x('A harvest.', 'Uma colheita.'),
  shop: x('A workshop. Two of them share one job, with six hands.', 'Uma oficina. Dois deles dividem um serviço, com seis mãos.'),
}
/** What a screen reader hears while the picture is still being found. */
export const LOOK: Record<PicId, Text> = {
  star: x('Upright lines, and a round shape in them.', 'Riscos em pé, e neles uma forma redonda.'),
  player: x('Somebody standing next to something with strings.', 'Alguém em pé ao lado de uma coisa com cordas.'),
  street: x('Towers, and many figures between them.', 'Torres, e muitas figuras no meio.'),
  after: x('A large sphere, and pieces floating around it.', 'Uma esfera grande, e pedaços flutuando em volta.'),
  ring: x('Something small on its way to something large and broken.', 'Uma coisa pequena a caminho de uma coisa grande e quebrada.'),
  grow: x('Four shapes in a row, from small to large.', 'Quatro formas em fila, da pequena para a grande.'),
  field: x('Rows of plants and two bent figures.', 'Fileiras de plantas e duas figuras curvadas.'),
  shop: x('Two figures at a bench, with a wheel between them.', 'Duas figuras numa bancada, com uma roda entre elas.'),
}

/** The message, in parts. It is one text in the file; here each part waits for the reader. */
export const MSG: [string, Text][] = [
  ['m0', x('The day we learned to listen to the sky, we heard you.', 'No dia em que aprendemos a escutar o céu, ouvimos vocês.')],
  ['m1', x('We answered. Your governments heard us, and never told you.', 'Nós respondemos. Os governos de vocês ouviram e nunca contaram.')],
  ['m2', x('You taught us to heal and to fly. We found no way to thank you.', 'Vocês nos ensinaram a curar e a voar. Não achamos um jeito de agradecer.')],
  ['m3', x('Side by side with you, we opened gates that reach any place and any age.', 'Lado a lado com vocês, abrimos portões que levam a qualquer lugar e a qualquer época.')],
  ['m4', x('Then blue lights came down on us. They were yours. We still do not know why.', 'Depois caíram luzes azuis sobre nós. Eram de vocês. Até hoje não sabemos por quê.')],
  ['m5', x('Three hundred thousand of us are left, on a world that is ending.', 'Restam trezentos mil de nós, num mundo que está acabando.')],
  ['m6', x('We could have used a gate to erase you before you began. We nearly did. We are ashamed of it.', 'Dava para usar um portão e apagar vocês antes do começo. Foi por pouco. Temos vergonha disso.')],
  ['m7', x('That was when one of your probes arrived, with a record inside. You were looking for company.', 'Foi aí que chegou uma sonda de vocês, com um disco dentro. Vocês estavam procurando companhia.')],
  ['m8', x('We have strength for one last crossing. We chose to answer.', 'Temos força para uma última travessia. Escolhemos responder.')],
]
export const LAST: [string, Text][] = [
  ['m9', x('We cannot tell if this will save us. If there is time, become someone else. If there is not, thank you for the music.', 'Não dá para saber se isto vai nos salvar. Se der tempo, sejam outros. Se não der, obrigado pela música.')],
  ['m10', x('Whatever you do, whatever you become, we find you beautiful. From one people that makes music to another.', 'Façam o que fizerem, virem o que virarem, para nós vocês são belos. De um povo que faz música para outro.')],
]
/** The operator who listens to that star, by telephone. */
export const OPS: [string, Text][] = [
  ['op0', x('Gliese 445, nothing tonight. I like to check.', 'Gliese 445, nada hoje. Eu gosto de conferir.')],
  ['op1', x('Me again. The star is quiet. I left the volume up anyway.', 'Eu de novo. A estrela está quieta. Deixei o volume alto mesmo assim.')],
  ['op2', x('Nothing from Gliese 445. If they ever call, I will be the first to hear it.', 'Nada de Gliese 445. Se um dia ligarem, a primeira a ouvir sou eu.')],
]

/** On the parts of the probe, when it can be seen from outside. */
export const TAGS: [string, Text][] = [
  ['dish', x('The dish is the right size and the right metal. It is why there is a cage.', 'A antena tem o tamanho e o metal certos. É por causa dela que existe a gaiola.')],
  ['cam', x('The camera is a shell. Whoever built it had only part of the plans.', 'A câmera é só a casca. Quem montou tinha só uma parte dos planos.')],
  ['disc', x('The record was bolted here, on the outside, like on ours.', 'O disco vinha parafusado aqui, do lado de fora, como na nossa.')],
]

export const HERE = [
  x('Put the needle on the golden record and turn it with your finger. At the right speed the hum becomes a picture.', 'Pouse a agulha no disco dourado e gire com o dedo. Na velocidade certa, o zumbido vira figura.'),
  x('Falling to the right means too fast, climbing means too slow. Let go and the record keeps turning for a while. One turn takes 3.6 seconds.', 'Caindo para a direita, está depressa; subindo, está devagar. Solte e o disco continua girando por um tempo. Uma volta leva 3,6 segundos.'),
  x('Keyboard: up and down arrows change the speed, Enter lifts or lowers the needle. In calm mode the record turns alone and you only hold it.', 'Teclado: setas para cima e para baixo mudam a velocidade, Enter levanta ou pousa a agulha. No modo calmo, o disco gira sozinho e você só segura.'),
]
