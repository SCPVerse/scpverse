// SCP-3333 to read: one ladder down the whole page, climbed four times. What people say stands on a rung, with the name of whoever
// says it; what the record says is cut into the boards. The thing up there takes a person and keeps the voice, and the page does
// that to the reader: the man says "Doctor" and later "Doc", in the same type and the same ink, and nothing points at it.
// The numbers in data-f are the facts of folhas/3333.md: the photo test counts them.
// Not to be said anywhere: when each one was taken (the file leaves it open), and nothing before the tag. Nothing is drawn of what lives up there.
import './r3333.css'
import { loop } from '../../audio/samples'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { door, far, grid, hatches, lean, outside, pack, ridges, under } from './r3333-art'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const MAN = x('The man', 'O homem'), DOC = x('Williams', 'Williams'), ANN = x('Annette', 'Annette'), POST = x('The post', 'O posto'), CALL = x('A voice below', 'Uma voz embaixo')
const mod = (n: number) => x('Mod-' + n, 'Mod-' + n)
/** A line of the ladder: the facts it carries, who says it (nobody: the record), the words. */
type Rung = [f: string, who: Text | null, say: Text, cls?: string]
const note = (f: string, say: Text): Rung => [f, null, say]

const FIRST: Rung[] = [
  note('9 10', x('The record gives him only a number, D-4f68a. He climbs alone, with a camera, and Doctor Williams follows from below.', 'O registro só dá a ele um número, D-4f68a. Ele sobe sozinho, com uma câmera, e a doutora Williams acompanha de baixo.')),
  ['10', DOC, x('Good. Stop talking, please, and carry on up.', 'Ótimo. Pare de falar, por favor, e continue subindo.')],
  note('3 4', x('Outside, the landscape is a copy too, with no plant, no animal and no people. Each lookout stands higher than the one before, and the outside stairs grow with it.', 'Lá fora a paisagem também é cópia, sem planta, bicho nem gente. Cada posto é mais alto que o anterior, e a escada de fora cresce junto.')),
  note('11', x('She asks him to go out by the door. A strong wind throws him against the wall and drags the furniture about.', 'Ela pede que ele saia pela porta. Um vento forte o joga na parede e arrasta os móveis.')),
]
const TEST: Rung[] = [
  note('12', x('Every ten floors he does some multiplication.', 'A cada dez andares ele faz umas contas de multiplicar.')),
  ['12 14', MAN, x('Doctor? What are these sums for?', 'Doutora? Para que servem estas contas?')],
  ['12', DOC, x('To see whether the air is getting thin. With thin air, the brain slows down.', 'Para saber se o ar está ficando fraco. Com pouco ar, o cérebro fica lento.')],
  ['12', MAN, x('Am I going to die?', 'Eu vou morrer?')],
  ['12', DOC, x('No, no. You get them right just as you did down here.', 'Não, não. Você acerta igual acertava aqui embaixo.')],
  ['14', MAN, x('Oh. Thanks, Doctor.', 'Ah. Obrigado, doutora.')],
  note('13', x('184 floors would make some 673 metres. He has gone up far less than that.', '184 andares dariam uns 673 metros. Ele subiu bem menos.')),
]
const RIDGE: Rung[] = [
  ['14 15', MAN, x('Doctor! Over there, on that peak. Are those people?', 'Doutora! Ali, naquele pico. Aquilo é gente?')],
  note('15 16', x('Morning of the second day. Two small figures, standing still on a ridge. From the base nobody can see them. He takes a pair of binoculars. They turn round and go behind the ridge.', 'Manhã do segundo dia. Duas figuras pequenas, paradas numa crista. Da base não dá para ver. De binóculo, ele vê que elas se viram e somem atrás da crista.')),
  ['16', MAN, x('They looked straight at me. I think one of them pointed.', 'Olharam bem para mim. Acho que uma apontou.')],
]
const THIRD: Rung[] = [
  note('18', x('The next morning he forgets to turn the camera on, until they remind him.', 'Na manhã seguinte ele esquece a câmera desligada, até ser lembrado.')),
  ['18', MAN, x('You have to let me come down, Doc. There’s something wrong here.', 'Você tem que me deixar descer, Doc. Tem alguma coisa errada aqui.')],
  note('20', x('He asks to come down again and again. Every time, the answer is no.', 'Ele pede para descer outras vezes. Todos os pedidos são negados.')),
]
const DARK: Rung[] = [
  note('21', x('On floor 527 the ladder ends. The lookouts now stand side by side, like squares on a board, joined at the door. There is no light, no sky and no ground.', 'No andar 527 a escada acaba. Os postos agora ficam lado a lado, ligados pela porta. Não há luz, nem céu, nem chão.')),
  ['21', MAN, x('This isn’t right, Doc! I can’t see a thing!', 'Isto não está certo, Doc! Não enxergo nada!')],
  note('22', x('The flashlight has no batteries in it. He cannot find the spare ones.', 'A lanterna está sem pilhas. Ele não acha as de reserva.')),
  ['23', MAN, x('Wait. I see something, Doc!', 'Espera. Estou vendo uma coisa, Doc!')],
  note('23', x('His camera shows nothing.', 'A câmera dele não mostra nada.')),
  ['24', DOC, x('If you come down, they will shoot you! What do you see?', 'Se você descer, vão atirar em você! O que você está vendo?')],
  note('25', x('The camera and the microphone go dead together. The man is gone.', 'A câmera e o microfone caem juntos. O homem some.')),
]
const FIVE: Rung[] = [
  note('26', x('Five agents, a team called Mod-0, go up to find him. The batteries were checked three times.', 'Cinco agentes, a equipe Mod-0, sobem para achar o homem. As pilhas, conferidas três vezes.')),
]
const FIVE_UP: Rung[] = [
  note('27', x('They find the room the wind had turned upside down, just as he left it. There is no wind now. They go outside and walk for hours.', 'Eles acham a sala que o vento tinha bagunçado, do jeito que ficou. Agora não venta. Andam horas lá fora.')),
  ['27 34', mod(2), x('There is nothing here. Doctor?', 'Não tem nada aqui. Doutora?')],
]
const TOP: Rung[] = [
  note('28', x('On the fourth day they reach the top. A glow stick dropped through a hole in the floor shows no bottom. A flare shows no ceiling.', 'No quarto dia chegam ao topo. Um bastão de luz jogado num buraco do piso não mostra fundo. Um sinalizador não mostra teto.')),
  ['29', mod(3), x('I found his backpack. There is nothing in it.', 'Achei a mochila dele. Não tem nada dentro.')],
]
const LOST: Rung[] = [
  ['29', mod(4), x('And no sign of a fight.', 'E nenhum sinal de luta.')],
  ['30', mod(1), x('Where’s Graham?', 'Cadê o Graham?')],
  note('30', x('Graham is Mod-5. On the way there, his flashlight had gone out.', 'Graham é o Mod-5. No caminho até ali, a lanterna dele tinha apagado.')),
  ['30 34', mod(1), x('Can you see his camera, Doctor?', 'Você vê a câmera dele, doutora?')],
  ['30', DOC, x('No. It is all black.', 'Não. Está tudo preto.')],
  note('31', x('The others look for him in pairs. Two thuds. Something dripping. One more thud. The cameras go dead almost together, until one agent is left.', 'Os outros procuram em duplas. Dois baques. Alguma coisa pingando. Mais um baque. As câmeras caem quase juntas, até sobrar um agente.')),
  ['31', mod(1), x('I think there’s something in here with me.', 'Acho que tem alguma coisa aqui comigo.')],
]
const BACK: Rung[] = [
  note('32', x('The four cameras come back, one after the other, as if somebody were switching them on by hand.', 'As quatro câmeras voltam, uma depois da outra, como se alguém as ligasse com a mão.')),
  ['34', mod(3), x('I dunno, Doc. There was something on the floor, and I tripped.', 'Sei lá, Doc. Tinha alguma coisa no chão, e eu tropecei.')],
  ['33', mod(1), x('Where are you all? Say your numbers!', 'Onde vocês estão? Digam seus números!')],
]
const GHOST: Rung[] = [
  note('35', x('Mod-1’s camera goes dead for a moment and comes back.', 'A câmera do Mod-1 apaga por um instante e volta.')),
  ['35', mod(1), x('I saw it too.', 'Eu também vi.')],
  ['36', DOC, x('Saw what?', 'Viu o quê?')],
  ['36', mod(3), x('A castle! No, a mountain!', 'Um castelo! Não, uma montanha!')],
  ['36', mod(4), x('A ghost of a mountain!', 'Uma montanha fantasma!')],
  ['36', mod(5), x('In flames, made of smoke and air.', 'Em chamas, feita de fumaça e ar.')],
  note('36', x('The cameras show the lookout, and nothing else.', 'As câmeras só mostram o posto.')),
  note('37', x('They come down fast. They say they are confused and do not want to go back. They are against sending anybody else.', 'Eles descem depressa. Dizem que estão confusos, não querem voltar e são contra mandar outra pessoa.')),
]
const SIGNS: Rung[] = [
  note('38 39', x('So they send somebody no image and no sound can fool: Annette, Specialist 0, who is deaf and blind and does not speak. She talks in signals, through a device in her hand. The doctor and the five follow from below.', 'Então mandam alguém que nenhuma imagem e nenhum som enganam: Annette, a Especialista 0, cega, surda e muda. Ela fala por sinais, com um aparelho na mão. A doutora e os cinco acompanham de baixo.')),
  ['42', mod(5), x('I don’t like this.', 'Não estou gostando disto.')],
  ['40', ANN, x('SOMEONE OUTSIDE. WATCHING.', 'ALGUÉM LÁ FORA. OLHANDO.'), 'is-sign'],
  ['40', ANN, x('STILL WITH ME. I WAS WRONG. IT IS NOT JUST WATCHING.', 'AINDA ME ACOMPANHA. ERREI. NÃO ESTÁ SÓ OLHANDO.'), 'is-sign'],
  note('40', x('The camera turns to the window. A shape ducks out of sight.', 'A câmera vira para a janela. Um vulto se abaixa.')),
  ['42', mod(5), x('Come back, Specialist!', 'Volte, Especialista!')],
  ['42', ANN, x('NO.', 'NÃO.'), 'is-sign'],
  note('41', x('She does not stop, not even to sleep. She reaches the top in far less time than the others.', 'Ela não para nem para dormir. Chega ao topo em bem menos tempo que os outros.')),
]
const FOUND: Rung[] = [
  ['43', ANN, x('HERE. FOUND SOMEONE.', 'AQUI. ACHEI ALGUÉM.'), 'is-sign'],
  note('43', x('It is a dead body. Something rustles in the dark, closer and closer.', 'É um corpo. No escuro, alguma coisa farfalha, cada vez mais perto.')),
  ['42', mod(5), x('Get out of there, Specialist! Leave that! Go!', 'Saia daí, Especialista! Largue isso! Saia!')],
  ['43', ANN, x('METAL. WORDS.', 'METAL. PALAVRAS.'), 'is-sign'],
  note('44', x('A thud. The signals turn into loose letters.', 'Um baque. Os sinais viram letras soltas.')),
  ['44', DOC, x('Annette?', 'Annette?')],
  ['44', ANN, x('THERE IS A MOUNTAIN. I NEED TO COME DOWN. WHERE IS THE LIGHT?', 'TEM UMA MONTANHA. PRECISO DESCER. CADÊ A LUZ?'), 'is-sign'],
  note('44 45', x('Annette is blind. Her flashlight comes on and lights up what is in her hand.', 'Annette é cega. A lanterna dela acende e ilumina o que ela tem na mão.')),
]
const TOLD: Rung[] = [
  note('45', x('The body up there is Graham, Mod-5. He never came down. The Mod-5 who was talking beside the doctor was not him.', 'O corpo lá em cima é de Graham, o Mod-5. Ele nunca desceu. O Mod-5 que falava ao lado da doutora não era ele.')),
  note('33 46', x('Something lives at the top, and it takes the place of whoever goes up, with the same face and the same voice. When they said their numbers, four had given somebody else’s, and nobody noticed.', 'Alguma coisa vive no topo e toma o lugar de quem sobe, com o mesmo rosto e a mesma voz. Na chamada, quatro tinham dado o número de outro, e ninguém reparou.')),
]
const MONTH: Rung[] = [
  note('46', x('The things that came down killed or copied everybody at the post. No call for help went out.', 'As coisas que desceram mataram ou imitaram todos no posto. Nenhum pedido de socorro saiu.')),
  ['47', POST, x('The work goes on. Send more people.', 'O trabalho continua. Mandem mais gente.')],
  ['47', POST, x('More people. More equipment.', 'Mais gente. Mais material.')],
  note('47 48', x('It lasted more than a month. An assistant in supplies managed to send a warning, before they got to him too.', 'Durou mais de um mês. Um assistente de suprimentos conseguiu mandar um aviso antes de ser pego.')),
  note('49 50', x('The rescue team found the post empty. More than 50 people were lost. Many of the things had already left, some without copying anybody from the Foundation.', 'O socorro achou o posto vazio. Mais de 50 pessoas perdidas. Muitas coisas já tinham saído, algumas sem imitar ninguém da Fundação.')),
]
const FLEE: Rung[] = [
  note('51 52 69', x('On 2 April 2039 a message in code arrives from Doctor Williams’s phone. It does not seem to have come from inside the tower, and nobody knows where it was sent from. Doctor Aardman adds it to the file. It is a recording, made right after Annette’s climb.', 'Em 2 de abril de 2039 chega uma mensagem em código do celular da doutora Williams. Não parece ter saído da torre, e ninguém sabe de onde veio. O doutor Aardman a junta à ficha: uma gravação feita logo depois da subida de Annette.')),
  note('53', x('She runs up the tower with a gun, blocking the hatches.', 'Ela foge torre acima, com uma arma, bloqueando os alçapões.')),
  ['54', DOC, x('They fooled us, and they did it well. Everything just vague enough. Who argues with a trained team that turns and runs? And I wasn’t close to any of them.', 'Eles nos enganaram, e muito bem. Tudo vago na medida. Quem discute com uma equipe treinada que volta correndo? E eu não conhecia nenhum deles de perto.')],
  ['55', CALL, x('Doctor Williams! We are the rescue team! We got a distress call from this post! Open up!', 'Doutora Williams! Somos a equipe de socorro! Recebemos um chamado deste posto! Abra!')],
  ['55', DOC, x('Stay back! I’m not falling for that!', 'Para trás! Nessa eu não caio!')],
  note('56', x('Fingers come in through the gap. They go flat, with no bone in them.', 'Uns dedos entram pela fresta. Ficam chatos, sem osso nenhum dentro.')),
  note('57', x('She climbs for more than twelve hours, passes out, and wakes up screaming.', 'Ela sobe mais de doze horas, desmaia e acorda gritando.')),
]
const RAIN: Rung[] = [
  ['58', DOC, x('Still here. I’m so thirsty.', 'Ainda estou aqui. Que sede.')],
  note('58', x('It starts to rain. She laughs, goes out to drink, and comes back in.', 'Começa a chover. Ela ri, sai para beber e volta.')),
  ['58', DOC, x('It’s salty.', 'É salgada.')],
  note('59', x('A knock on the door. Then a knock on the other side. It is the man from the first climb, very thin, leaning on the door.', 'Batem à porta e, depois, do outro lado. É o homem da primeira subida, muito magro, encostado na porta.')),
]
const DOOR: Rung[] = [
  ['59', MAN, x('Let me in, Doc! There’s no water out here!', 'Abre aqui, Doc! Não tem água aqui fora!')],
  ['60', DOC, x('You’re not him. He never called me Doc! Not once!', 'Você não é ele. Ele nunca me chamou de Doc! Nem uma vez!')],
  note('61', x('His face goes empty.', 'O rosto dele fica vazio.')),
  ['61', MAN, x('I never really paid attention to him.', 'Eu nunca prestei muita atenção nele.')],
  note('62', x('He breaks the glass and comes in, and she brings him down. Inside there was something else, black, with wings you can almost see through.', 'Ele quebra o vidro e entra, e ela o derruba. Por dentro era outra coisa, preta, com asas quase transparentes.')),
]
const HOME: Rung[] = [
  ['63', DOC, x('People climb because they think they will understand up there. And here there is only a dead world.', 'A gente sobe achando que lá no alto vai entender. E aqui só tem um mundo morto.')],
  ['64', DOC, x('I just want to go home.', 'Eu só quero ir para casa.')],
]
const LAST: Rung[] = [
  ['65', DOC, x('I made it, Annette! I’m here.', 'Consegui, Annette! Cheguei.')],
  ['65', DOC, x('There’s nothing here. There never was. I think I was still hoping.', 'Não tem nada aqui. Nunca teve. Acho que eu ainda tinha esperança.')],
  note('66', x('Crooked steps in the dark. It is what took Annette’s place. It can barely walk in that body.', 'Passos tortos no escuro. É o que tomou o lugar de Annette. Mal anda com aquele corpo.')),
  ['67', DOC, x('I’m sorry.', 'Desculpa.')],
  note('68', x('What stands up afterwards has the doctor’s shape. It turns the camera off.', 'O que se levanta depois tem a forma da doutora. E desliga a câmera.')),
]
const T = {
  what: x('In a forest in Washington State there is a lookout for spotting fires, called Suntop. It has a ladder and a hatch in the ceiling. Whoever climbs through the hatch comes out in an identical lookout, empty, with another ladder and another hatch. And that one leads to another.', 'Numa floresta do estado de Washington, nos Estados Unidos, há um posto de vigia de incêndio, o Suntop. Tem uma escada e um alçapão no teto. Quem passa pelo alçapão sai num posto idêntico, vazio, com outra escada e outro alçapão. E esse leva a outro.'),
  open: x('But I just left this room. It’s the same one, only empty.', 'Mas eu acabei de sair daqui. É a mesma sala, só que vazia.'),
  h1: x('First climb: a man alone', 'Primeira subida: um homem só'), h2: x('Second climb: five agents', 'Segunda subida: cinco agentes'), h3: x('Third climb: Annette', 'Terceira subida: Annette'), h4: x('Down below, for more than a month', 'Lá embaixo, por mais de um mês'), h5: x('Last climb: the doctor', 'Última subida: a doutora'),
  floor: x('floor', 'andar'), top: x('top', 'topo'),
  watch: x('Today the hatch stays locked, with somebody always posted under it, so that nothing goes up or comes down. They look over the door every day. A team made only for this, Lambda-1, hunts the things that got out.', 'Hoje o alçapão fica trancado, sempre com alguém embaixo, para que nada suba nem desça. A porta é examinada todo dia. Uma equipe criada só para isso, a Lambda-1, caça as coisas que saíram.'),
  key: x('The passage was found after the lookout was restored, following volcanic activity near Mount Rainier. None of the workers had made it. It was already padlocked and had to be forced, and the key was never found.', 'A passagem foi achada depois da reforma do posto, que veio após atividade vulcânica perto do monte Rainier. Nenhum dos trabalhadores a fez. Já estava com cadeado, foi arrombada, e a chave nunca apareceu.'),
  word: x('In the records, the man says “Doctor” for two days and “Doc” from then on. Among the five agents it is the same: before the cameras go dead you hear “Doctor”, afterwards only “Doc”. The file never remarks on it.', 'Nos registros, o homem diz “doutora” por dois dias e “Doc” depois. Entre os cinco agentes acontece igual: antes de as câmeras caírem se ouve “doutora”, depois só “Doc”. A ficha não comenta.'),
}

export const view = () => readPage({
  id: '3333',
  name: x('Tower', 'Torre'),
  hook: x('A fire lookout with a hatch in the ceiling that leads to the same lookout, over and over. Go down the page rung by rung.', 'Um posto de vigia de incêndio com um alçapão no teto que leva ao mesmo posto, uma vez atrás da outra. Desça a página degrau por degrau.'),
  author: 'Jekeled',
  acs: {
    contain: 'keter', struck: 'safe', origin: 'ours',
    why: {
      disrupt: x('The tower stays where it is, but what lived in it has got out and is on the loose.', 'A torre fica no mesmo lugar, mas o que vivia nela já saiu e anda solto.'),
      risk: x('Whoever goes up may be killed, and something else comes back with their face and voice.', 'Quem sobe pode ser morto, e outra coisa volta com o rosto e a voz dele.'),
    },
  },
  ours: x('The ladder, its boards and the drawings are SCPVerse creations. The lines come from the records, shortened and in our own words. The two requests from the post are ours too: the file only says that it kept asking for people and equipment. We left out how the bodies are described.', 'A escada, as tábuas e os desenhos são criação do SCPVerse. As falas vêm dos registros, encurtadas e com as nossas palavras. Os dois pedidos do posto também são nossos: a ficha só diz que ele continuava pedindo gente e material. Deixamos de fora a descrição dos corpos.'),
  left: [
    x('The man also saw writing on the walls, which no camera ever showed.', 'O homem também via coisas escritas nas paredes, que câmera nenhuma mostrou.'),
    x('The full records of the climbs, with every order and every stop.', 'Os registros completos das subidas, com cada ordem e cada parada.'),
    x('What the thing looks like up close, and how it gets into a body. It is graphic.', 'Como a coisa é de perto, e como ela entra num corpo. É forte.'),
  ],
  kin: [
    { id: '087', name: x('The Stairwell', 'A Escadaria'), why: x('Another climb with no end, only downwards, with people sent in alone and a doctor on the radio.', 'Outra escada sem fim, só que para baixo, com gente mandada sozinha e um doutor no rádio.') },
    { id: '939', name: x('With Many Voices', 'Com Muitas Vozes'), why: x('It also calls people in the voice of somebody it has already caught.', 'Também chama as pessoas com a voz de quem já pegou.') },
    { id: '3008', name: x('The Shop With No Exit', 'A Loja Sem Saída'), why: x('An ordinary place that repeats itself and never ends.', 'Um lugar comum, que se repete e não acaba.') },
  ],
  next: { id: '5140', name: x('Everest', 'Everest'), why: x('Another climb where some of those who went up are still there.', 'Outra subida em que parte de quem foi continua lá.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    const rung = ([f, who, say, cls]: Rung) => who
      ? `<p class="d-say${cls ? ` ${cls}` : ''}" data-f="${f}" data-who="${esc(who.en)}"><b>${t(who)}:</b> <span>${t(say)}</span></p>`
      : `<p class="d-note" data-f="${f}">${t(say).replace('D-4f68a', '<span class="is-whole">D-4f68a</span>')}</p>`
    const lad = (r: Rung[]) => r.map(rung).join('')
    const bare = (n: number) => `<div class="d-bare" style="--n:${n}" aria-hidden="true"></div>`
    const floor = (n: string, w: Text) => `<p class="d-floor">${n ? `<span>${t(w)}</span> ` : ''}<b>${n || t(w)}</b></p>`
    const head = (k: Text) => { const [a, b] = k[L].split(': '); return `<h2 class="d-head"><span>${esc(a)}${b ? ':' : ''}</span>${b ? ` ${esc(b)}` : ''}</h2>` }
    const call = (f: string, of: [number, number][]) => `<div class="d-call" data-f="${f}">${of.map(([a, b]) => `<p><b>Mod-${a}:</b> <span>Mod-${b}.</span></p>`).join('')}</div>`
    const sky = (cls: string, inner: string, art = '') => `<section class="m-sky is-${cls}">${art}<div class="m-lad">${inner}</div></section>`
    return `<div class="m-tower">
      <section class="m-sky is-room">${hatches()}<div class="m-lad"><div class="m-lift">${lean()}</div>
        <p class="d-say is-open" data-f="9" data-who="The man"><b>${t(MAN)}:</b> <span>${t(T.open)}</span></p>
        <div class="m-sign" data-f="1 2"><h1>${L === 'en' ? 'Tower' : 'Torre'} <span>SCP-3333</span></h1><p>${t(T.what)}</p></div>${bare(1)}</div></section>
      ${sky('day', head(T.h1) + floor('1', T.floor) + lad(FIRST) + bare(2) + floor('184', T.floor) + lad(TEST), far())}
      ${sky('dusk', bare(4))}
      ${sky('morn', bare(5) + lad(RIDGE), ridges(true))}
      ${sky('dusk is-late', bare(1) + floor('345', T.floor) + `<p class="d-note" data-f="17">${L === 'en' ? 'He sleeps there.' : 'Ele dorme ali.'}</p>` + bare(3))}
      ${sky('grey', lad(THIRD) + bare(1))}
      ${sky('dark is-in is-grid', floor('527', T.floor) + bare(3) + lad(DARK) + bare(4), grid())}
      ${sky('day is-out', head(T.h2) + lad(FIVE) + call('26', [[1, 1], [2, 2], [3, 3], [4, 4], [5, 5]]) + bare(1) + lad(FIVE_UP) + bare(1), far())}
      ${sky('dark is-in', floor('', T.top) + lad(TOP))}
      ${sky('dark is-lit', bare(5), pack())}
      ${sky('dark', lad(LOST) + bare(4) + lad(BACK) + call('33', [[2, 3], [3, 5], [4, 2], [5, 4]]) + lad(GHOST) + bare(1))}
      ${sky('grey is-out', head(T.h3) + lad(SIGNS) + bare(1))}
      ${sky('dark is-in', floor('', T.top) + lad(FOUND) + `<div class="m-tag" data-f="45"><p><span>MTF Mod-5</span> <span>Graham Purcell</span></p></div>` + lad(TOLD) + bare(1))}
      ${sky('morn is-post', head(T.h4) + bare(5), outside())}
      ${sky('grey is-month', lad(MONTH) + bare(1))}
      ${sky('storm', head(T.h5) + lad(FLEE) + bare(1))}
      ${sky('storm is-rain', lad(RAIN))}
      ${sky('storm is-door', bare(5), door())}
      ${sky('storm', lad(DOOR) + bare(1) + lad(HOME) + bare(1))}
      ${sky('dark is-in', floor('', T.top) + lad(LAST) + bare(2))}
      <section class="m-under">${under()}<div class="m-foot">
        <p class="m-big" data-f="7 8 50">${t(T.watch)}</p><p data-f="5 6">${t(T.key)}</p><p>${t(T.word)}</p>
        <div class="m-bar">${p.bar}</div>${p.left}
        <div class="m-cred"><p>${p.credit}</p><p>${p.ours}</p><p class="m-li">${p.source}${p.licence}</p></div>${p.next}
      </div></section>
    </div>`
  },
  mount: ({ root, onEnd, later }) => {
    // the bar at the top takes the light of the stretch being read
    const seen = () => {
      const at = [...root.querySelectorAll<HTMLElement>('.m-sky, .m-under')].find((e) => e.getBoundingClientRect().bottom > 60)
      root.classList.toggle('is-night', !!at && /is-(dark|dusk|storm|room)|m-under/.test(at.className))
    }
    root.classList.add('is-night') // the first screen; the page has no height yet
    later(60, seen)
    addEventListener('scroll', seen, { passive: true })
    onEnd(() => removeEventListener('scroll', seen))
  },
  scene: () => {
    const wind = loop('vento', 0.12)
    return { nodes: [], end: () => wind.stop(1.2) }
  },
})
