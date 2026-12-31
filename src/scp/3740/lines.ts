// SCP-3740: every word of the page. What is said here is what will be recorded (pesquisa/falas/3740.json is made from this file).
import type { Text } from '../../ui/scp-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Who = 'ashur' | 'guard' | 'suen'
/** loud: one of his shouts, drawn as wide as the screen. how: for whoever records it. */
export interface Say { who: Who; t: Text; loud?: true; how: string }
const a = (en: string, pt: string, how: string): Say => ({ who: 'ashur', t: x(en, pt), how })
const A = (en: string, pt: string, how: string): Say => ({ who: 'ashur', t: x(en, pt), how, loud: true })
const g = (en: string, pt: string, how: string): Say => ({ who: 'guard', t: x(en, pt), how })
const s = (en: string, pt: string, how: string): Say => ({ who: 'suen', t: x(en, pt), how })

export const SAY = {
  door: g('Nobody in there has a plain name, so answer only to a title. If he praises your elbow, thank him.', 'Lá dentro ninguém tem nome comum: responda só por título. Se ele elogiar o seu cotovelo, agradeça.', 'briefing somebody at a door, for the hundredth time'),
  doorBack: g('He has been asking for you since breakfast. I said you were seeing to an earthquake.', 'Ele pergunta por você desde o café. Eu disse que você foi resolver um terremoto.', 'tired, almost fond'),
  hi: A('A VISITOR! What manner of god knocks first?', 'UM VISITANTE! Que divindade é essa que bate antes de entrar?', 'delighted, arms wide open'),
  proof: a('Show me your power! Any size. I am already sitting down.', 'Mostre o seu poder! De qualquer tamanho. Já estou sentado.', 'a child in front of a magician'),
  hiBack: a('So long without you! Four days? Four hundred? Do another one! I am already sitting down.', 'Quanto tempo sem você! Quatro dias? Quatrocentos? Faça mais um! Já estou sentado.', 'an old friend, breathless'),
  hintTrick: g('Anything out of your pocket. He once gave a title to an umbrella.', 'Qualquer coisa do seu bolso. Ele já deu título a um guarda-chuva.', 'without moving his lips'),
  hintCoin: g('Coin behind his ear. Pencil down your throat, as far as he can tell. Or pull your thumb.', 'A moeda, na orelha dele. O lápis, para baixo, como se engolisse. Ou puxe o polegar.', 'without moving his lips'),
  almost: a('I nearly saw it! Again! I blinked!', 'Quase vi! De novo! Eu pisquei!', 'leaning forward'),

  coinEar: A('FROM MY EAR! How long has it been in there?', 'DA MINHA ORELHA! Quanto tempo ela esteve ali?', 'astonished, one hand on his ear'),
  coinDrop: A('GONE! Into thin air! I looked everywhere!', 'SUMIU! No ar! Já olhei em todo lugar!', 'astonished; the coin is lying right in front of him'),
  thumbOff: A('Put it back! Put it back!', 'Ponha de volta! Ponha!', 'real horror, not a bit of comedy in it'),
  thumbOn: A('HA! YOU DID!', 'HA! PÔS!', 'relief, then a roar of laughter'),
  thumbLate: A('IT CAME BACK! I had begun its farewell speech!', 'VOLTOU! Eu já tinha começado o discurso de adeus!', 'wiping an eye'),
  hintThumb: g('Give him the thumb back. He is suffering.', 'Devolva o polegar. Ele está sofrendo.', 'without moving his lips'),
  pencilGone: A('YOU ATE A TREE! Without salt!', 'COMEU UMA ÁRVORE! E sem sal!', 'pure admiration'),
  pencilPeek: A('YOU ATE HALF! Saving the rest for winter! Wise!', 'COMEU METADE! Guardou o resto para o inverno! Que sabedoria!', 'pure admiration; the pencil is plainly sticking out'),
  switchOff: A('YOU PUT OUT THE CEILING! Even the night obeys you!', 'VOCÊ APAGOU O TETO! Até a noite obedece!', 'whispering loudly in the dark, then shouting'),
  switchTwice: A('AN ECLIPSE! And then you gave the day back! How polite!', 'UM ECLIPSE! E depois devolveu o dia! Que educação!', 'applauding'),

  you: A('YOU!', 'VOCÊ!', 'proclaiming, as if from a mountain'),
  named: a('That is what the whole castle will call you! Me first, and the loudest!', 'É assim que o castelo inteiro vai chamar você! Eu primeiro, e mais alto!', 'beaming'),
  truth: A('ONLY A TRICK? HA! Only a god would be this modest!', 'SÓ UM TRUQUE? HA! Só uma divindade seria tão modesta!', 'laughing until he hits the table'),
  helmet: g('My helmet. Never mind. It lives in that corner now.', 'O meu capacete. Deixa. Agora ele mora naquele canto.', 'without moving his lips'),

  game: a('And now, checkers! I warn you, I have never lost. I lost once. We do not speak of it.', 'E agora, damas! Já aviso: nunca perdi. Perdi uma vez. Não se fala nisso.', 'boasting, then very quickly, then boasting again'),
  rule: g('He has to win. The last time he lost, he mourned for ten days.', 'Ele precisa ganhar. Da última vez que perdeu, foram dez dias de luto.', 'without moving his lips'),
  tale1: a('So there I stood, alone against the river. My turn? There. Now, about that river.', 'Então fiquei sozinho contra o rio. É a minha vez? Pronto. O rio, dizia eu.', 'telling a battle, not looking at the board'),
  tale2: a('The river had a friend. Another river! I had one spear and a great many opinions. There, I played.', 'O rio tinha um amigo. Outro rio! Eu tinha uma lança e muita opinião. Pronto, joguei.', 'telling a battle, not looking at the board'),
  tale3: a('So I blew. The river landed in the desert, and the fish still send me complaints. Your turn!', 'Aí eu soprei. O rio foi parar no deserto, e os peixes reclamam até hoje. Sua vez!', 'telling a battle, not looking at the board'),
  tale4: a('Then the hill surrendered. It had not even been fighting! Did I play already?', 'Nisso, o morro se rendeu. Ele nem estava na briga! Já joguei?', 'telling a battle, not looking at the board'),
  tale5: a('Your stone is looking at me in fear. Quite right, stone.', 'A sua pedra está me olhando com medo. Faz bem, pedra.', 'confiding in the stone'),
  ate: A('GOT IT! I did not even see myself do it!', 'COMI! Nem eu vi!', 'surprised by himself'),
  ate2: A('TWO AT ONCE! Look at me! LOOK AT ME!', 'DUAS DE UMA VEZ! Olhe para mim! OLHE!', 'beside himself'),
  lost1: a('You took one. That is fine. It was my favourite.', 'Você levou uma. Tudo bem. Era a minha preferida.', 'a smile that is not working'),
  lost2: a('And another. I am calm. It is the ceiling that is shaking.', 'Mais uma. Estou calmo. Quem está tremendo é o teto.', 'the smile has gone'),
  hintLose: g('Let him take two. For the love of you.', 'Deixe ele comer duas. Pelo amor de você.', 'without moving his lips, pleading'),
  hintThis: g('This one. Push it to where he can see it.', 'Esta aqui. Empurre para onde ele alcança.', 'without moving his lips'),
  hintWin: g('You are going to win like this. Put his stone back and say it rose from the dead.', 'Assim você ganha. Ponha a pedra dele de volta e diga que ela ressuscitou.', 'without moving his lips, alarmed'),
  hintBack: g('You are going to win like this. Take the move back and say the stone rose from the dead.', 'Assim você ganha. Volte a jogada e diga que a pedra ressuscitou.', 'without moving his lips, alarmed'),
  risen: A('IT ROSE FROM THE DEAD! Welcome back, stone!', 'ELA VOLTOU DOS MORTOS! Que saudade, pedra!', 'not one second of doubt'),
  win: A('VICTORY! You fought well, for someone who fought so badly!', 'VITÓRIA! Você lutou bem, para quem lutou tão mal!', 'triumph, generous'),
  more: a('One more! Your luck may turn. It will not, but it may.', 'Mais uma! A sua sorte pode virar. Não vai, mas pode.', 'already setting the stones'),
  win2: A('AGAIN! Tell the river! Tell BOTH rivers!', 'DE NOVO! Avisem o rio! Avisem OS DOIS rios!', 'triumph, hugging the air'),

  lose: a('Leave me. Tell the wind.', 'Deixem-me. Avisem o vento.', 'very small, for once'),
  tiptoe: g('Ten days. Walk on your toes.', 'Dez dias. Ande na ponta dos pés.', 'a whisper inside a whisper'),
  sigh1: a('It was such a young stone.', 'Era uma pedra tão jovem.', 'under a blanket'),
  sigh2: a('It wanted to see the sea.', 'Ela queria conhecer o mar.', 'under a blanket'),
  sigh3: a('Is that soup? No. Take it away. Leave the soup.', 'Isso é sopa? Não quero. Pode levar. Deixe a sopa.', 'under a blanket, less sure'),
  title: A('I have thought long. Whoever beats me can only be the greatest there has ever been!', 'Pensei muito. Quem me vence só pode ser a maior força que já existiu!', 'quiet at first, then the whole voice comes back'),
  throne: a('Sit here beside me. The throne is small because your glory takes up the rest.', 'Sente aqui do meu lado. O trono é pequeno porque a sua glória ocupa o resto.', 'solemn, very proud of the throne'),

  suen1: s('Ashur? Come on, your time is up, we are... Wait. What is all this?', 'Ashur? Vamos, acabou o seu tempo aqui, a gente... Espera. O que é tudo isto?', 'in a hurry, then puzzled'),
  suenHi: A('SUEN! Just in time! Show him! Go on, show him!', 'SUEN! Chegou na hora! Mostre a ele! Mostre!', 'introducing his two favourite people'),
  suenSee: A('DID YOU SEE THAT? I told you!', 'VIU ISSO? Eu falei!', 'elbowing his friend'),
  suen2: s('I saw. Oh, I saw it all right. Ah. I see.', 'Vi. Vi muito bem. Ah. Entendi.', 'to himself, looking at how it was done'),
  suen3: s('Are you the one looking after him? Thank you. Really. You have no idea.', 'É você que está tomando conta dele? Obrigado. Sério. Não faz ideia.', 'aside, fast, enormous relief'),
  suen4: s('We used to take turns. A few decades with me, a few with somebody who was always busy. Please, carry on.', 'A gente se revezava. Umas décadas comigo, umas com um que vivia ocupado. Continue, por favor.', 'aside, fast, already leaving'),
  moon: a('Good fellow. Swears he runs the Moon.', 'Bom sujeito. Jura que manda na Lua.', 'chuckling, fond'),

  poke1: a('Careful! I am muscle and wind all the way down.', 'Cuidado! Aqui é tudo músculo e vento.', 'flattered'),
  poke2: a('What an elbow! I have never seen one so well bent.', 'Que cotovelo! Nunca vi um tão bem dobrado.', 'sincere admiration'),
  poke3: a('The bear and I disagreed once. Now it travels with me.', 'O urso e eu discordamos uma vez. Agora ele viaja comigo.', 'patting the fur'),
  lampOn: a('Look! I clap, and it lights! Ulmar brought it to me!', 'Olhe! Eu bato palma e ela acende! Foi o Ulmar que trouxe!', 'showing his best toy'),
  lampAgain: a('Have I shown you this? Look! LOOK!', 'Já mostrei isto a você? Olhe! OLHE!', 'showing his best toy for the hundredth time'),
  ulmar: a('Ulmar the Unbroken! He licked his own elbow, and the arm stayed on!', 'Ulmar, o Inquebrável! Lambeu o próprio cotovelo, e o braço ficou no lugar!', 'pointing at a mural'),
  eleanora: a('Eleanora claps three times and it rains. INDOORS!', 'Eleanora bate três palmas e chove. AQUI DENTRO!', 'pointing at a mural'),
  maltheus: a('Maltheus touched the wall and made the day. With one finger!', 'Maltheus encostou na parede e fez o dia. Com um dedo!', 'pointing at a mural'),
  idol: a('That is the red idol. It watches the fire. It has never blinked.', 'É o ídolo vermelho. Ele vigia o fogo. Nunca piscou.', 'lowering his voice'),
  torch: a('They bow when you look at them. They did that for me too, once.', 'Elas se curvam quando você olha. Já fizeram isso por mim.', 'a little jealous'),
  guardHi: g('We fought side by side at the river, he says. I started here in March.', 'Ele diz que lutamos juntos no rio. Eu entrei aqui em março.', 'without moving his lips'),
} satisfies Record<string, Say>
export type Key = keyof typeof SAY

// ------------------------------------------------------------------ the names he gives
export type Trick = 'coin' | 'thumb' | 'pencil' | 'switch'
/** How it was done: the clean way, or the other one. He is convinced both times. */
export type Way = 0 | 1
/** A Portuguese name starts with a noun, so it fits anybody; the letter is its gender, for “Modesta”. */
type Name = [string, 'a' | 'o', string]
export const NAMES: Record<Trick, [Name[], Name[]]> = {
  coin: [
    [['Tempestade da Orelha de Ouro', 'a', 'Storm of the Golden Ear'], ['Relâmpago da Moeda Escondida', 'o', 'Lightning of the Hidden Coin'], ['Aurora do Tesouro de Orelha', 'a', 'Dawn of the Treasure in the Ear'], ['Trovão que Cobra Pedágio', 'o', 'Thunder that Charges a Toll'], ['Enxurrada de Um Centavo', 'a', 'Flood of One Penny']],
    [['Eclipse da Moeda Sumida', 'o', 'Eclipse of the Vanished Coin'], ['Nevoeiro do Bolso Furado', 'o', 'Fog of the Torn Pocket'], ['Cachoeira de Uma Moeda Só', 'a', 'Waterfall of a Single Coin'], ['Vendaval da Mão Vazia', 'o', 'Gale of the Empty Hand'], ['Neblina que Não Dá Troco', 'a', 'Mist that Gives No Change']],
  ],
  thumb: [
    [['Tempestade do Polegar Solto', 'a', 'Storm of the Loose Thumb'], ['Terremoto de Nove Dedos', 'o', 'Earthquake of Nine Fingers'], ['Aurora do Dedo que Volta', 'a', 'Dawn of the Returning Finger'], ['Trovão Desmontável', 'o', 'Thunder that Comes Apart'], ['Avalanche de Encaixe Perfeito', 'a', 'Avalanche of the Perfect Fit']],
    [['Cometa do Polegar Viajante', 'o', 'Comet of the Wandering Thumb'], ['Inverno do Dedo Ausente', 'o', 'Winter of the Absent Finger'], ['Tempestade sem Pressa Nenhuma', 'a', 'Storm in No Hurry at All'], ['Maré da Mão Incompleta', 'a', 'Tide of the Unfinished Hand'], ['Vulcão que Deixa Saudade', 'o', 'Volcano that is Sorely Missed']],
  ],
  pencil: [
    [['Fome das Florestas', 'a', 'Hunger of the Forests'], ['Relâmpago que Janta Madeira', 'o', 'Lightning that Dines on Wood'], ['Avalanche do Lápis Engolido', 'a', 'Avalanche of the Swallowed Pencil'], ['Vulcão de Grafite', 'o', 'Volcano of Graphite'], ['Tempestade sem Rascunho', 'a', 'Storm without a First Draft']],
    [['Nevasca que Mastiga Devagar', 'a', 'Blizzard that Chews Slowly'], ['Trovão com a Ponta de Fora', 'o', 'Thunder with the Tip Showing'], ['Garoa do Lápis Eterno', 'a', 'Drizzle of the Eternal Pencil'], ['Ciclone da Meia Porção', 'o', 'Cyclone of the Half Portion'], ['Geada que Guarda para Depois', 'a', 'Frost that Saves Some for Later']],
  ],
  switch: [
    [['Noite de Um Dedo Só', 'a', 'Night of a Single Finger'], ['Eclipse da Parede Obediente', 'o', 'Eclipse of the Obedient Wall'], ['Escuridão com Hora Marcada', 'a', 'Darkness by Appointment'], ['Crepúsculo do Botão', 'o', 'Dusk of the Button'], ['Sombra que Economiza Luz', 'a', 'Shadow that Saves Electricity']],
    [['Aurora que Liga e Desliga', 'a', 'Dawn that Turns On and Off'], ['Sol que Muda de Ideia', 'o', 'Sun that Changes its Mind'], ['Relâmpago de Dois Toques', 'o', 'Lightning of Two Taps'], ['Eclipse que Pede Desculpas', 'o', 'Eclipse that Says Sorry'], ['Madrugada de Cinco Segundos', 'a', 'Midnight of Five Seconds']],
  ],
}
/** One more piece for every visit, up to four in all. */
export const MORE: Record<Trick | 'won', Text[]> = {
  coin: [x('Dread of Ears', 'Pavor das Orelhas'), x('Ruin of Pockets', 'Ruína dos Bolsos'), x('Last Hope of Piggy Banks', 'Última Esperança dos Cofrinhos')],
  thumb: [x('Scourge of Gloves', 'Flagelo das Luvas'), x('Grief of Ring Makers', 'Desgosto dos Joalheiros'), x('Nine Tenths of a Miracle', 'Nove Décimos de Milagre')],
  pencil: [x('Terror of Stationers', 'Terror das Papelarias'), x('Friend to No Tree', 'Pesadelo das Árvores'), x('End of the Exam', 'Fim da Prova')],
  switch: [x('Headache of the Sun', 'Dor de Cabeça do Sol'), x('Fright of the Ceiling', 'Susto do Teto'), x('Bedtime of the World', 'Hora de Dormir do Mundo')],
  won: [x('Greatest There Has Ever Been', 'Maior Força que Já Existiu')],
}
/** What is kept: the first name, whether it is modest, and the pieces won later. */
export interface Named { t: Trick; w: Way; n: number; modest?: boolean; more: [Trick | 'won', number][] }
export const nameOf = (k: Named): Text => {
  const [pt, sex, en] = NAMES[k.t]?.[k.w]?.[k.n] ?? NAMES.thumb[0][0]
  const rest = k.more.map(([m, i]) => MORE[m]?.[i]).filter(Boolean)
  return x([`${k.modest ? 'Modest ' : ''}${en}`, ...rest.map((r) => r.en)].join(', '), [`${k.modest ? (sex === 'a' ? 'Modesta ' : 'Modesto ') : ''}${pt}`, ...rest.map((r) => r['pt-BR'])].join(', '))
}

// ------------------------------------------------------------------ the rest of the page
export const T = {
  h1: x('He believes everything', 'Ele acredita em tudo'),
  knock: x('Knock on the door', 'Bater na porta'),
  paper: x('You are a god or a goddess. You can choose which inside.', 'Você é deus ou deusa. De quê, dá para escolher lá dentro.'),
  paper2: x('He will ask for proof. A coin, a pencil or your own thumb will do. He is the real one, so be kind.', 'Ele vai pedir uma prova. Moeda, lápis ou o próprio polegar servem. O de verdade é ele, então seja gentil.'),
  paperBy: x('Mount Olympus Protocol, copy for visitors', 'Protocolo Monte Olimpo, via do visitante'),
  coin: x('Coin', 'Moeda'), coinTag: x('from his ear', 'sai da orelha dele'),
  pencil: x('Pencil', 'Lápis'), pencilTag: x('swallow it', 'engula'),
  thumb: x('Thumb', 'Polegar'), thumbTag: x('pull it off', 'arranque'),
  thumbBack: x('Put the thumb back', 'Pôr o polegar de volta'),
  coinSay: x('Coin: pull it out of his ear', 'Moeda: tirar da orelha dele'), pencilSay: x('Pencil: pretend to swallow it', 'Lápis: fingir que engole'), thumbSay: x('Thumb: pretend to pull it off', 'Polegar: fingir que arranca'),
  sw: x('Light switch', 'Interruptor de luz'),
  truth: x('It is only a trick', 'É só um truque'),
  sit: x('Sit down to play checkers', 'Sentar para jogar damas'),
  edge1: x('Forward only', 'Só para a frente'),
  edge2: x('Whoever can take must take', 'Quem pode comer, come'),
  board: x('Checkers. Your stones are the pale ones, at the bottom.', 'Damas. As suas pedras são as claras, embaixo.'),
  mine: x('Your stone on', 'Sua pedra em'), his: x('His stone on', 'Pedra dele em'), to: x('Move to', 'Andar para'), takes: x('taking', 'comendo'),
  back: x('Put his stone back', 'Devolver a pedra dele'), undo: x('Take the move back', 'Voltar a jogada'),
  you: x('You', 'Você'), he: x('Ashur', 'Ashur'), took: x('and took', 'e comeu'), moved: x('played to', 'jogou em'),
  day: x('day', 'dia'), days: x('Day {n} of mourning', '{n}º dia de luto'), tear: x('Tear off a day', 'Arrancar um dia'),
  wall: x('Those who proved they are gods', 'Quem já provou que é divino'),
  pin: x('Mount Olympus Protocol', 'Protocolo Monte Olimpo'), keep: x('Keep it up.', 'Continue assim.'),
  pinWon: x('He asks that nobody dust the throne.', 'Ele pede que não tirem o pó do trono.'),
  again: x('Back to the castle', 'Voltar ao castelo'),
  ashur: x('Ashur', 'Ashur'), guard: x('Guard', 'Guarda'), suen: x('Suen', 'Suen'),
  lamp: x('Lamp on the table', 'Luminária da mesa'), torch: x('Torch', 'Tocha'), idol: x('Red cloth on the wall', 'Pano vermelho na parede'),
  mural: x('Panel of', 'Painel de'),
  skip: x('Next', 'Seguir'),
}
export const SPOT: Record<string, Text> = { ulmar: x('Panel of Ulmar', 'Painel de Ulmar'), eleanora: x('Panel of Eleanora', 'Painel de Eleanora'), maltheus: x('Panel of Maltheus', 'Painel de Maltheus'), torch0: T.torch, torch1: T.torch, idol: T.idol }

export const HERE: Text[] = [
  x('Knock, and prove to a real god that you are one too. Any trick will do: he believes all of them. Then lose to him at checkers.', 'Bata na porta e prove a um deus de verdade que você também é. Qualquer truque serve: ele acredita em todos. Depois, perca para ele nas damas.'),
  x('Drag the coin to his ear, the pencil down past the table, or your thumb to the side. On the board, drag a pale stone or tap it and tap the lit square. With the keyboard, Tab picks, the arrows choose the square and Enter plays.', 'Arraste a moeda até a orelha dele, o lápis para baixo da mesa ou o polegar para o lado. No tabuleiro, arraste uma pedra clara ou toque nela e na casa acesa. No teclado, Tab escolhe, as setas mudam de casa e Enter joga.'),
]
export const OURS = x(
  'The guide at the door, the names he gives, the lines, the board positions, the panels and the crescent on Suen’s helm are SCPVerse creations. The coin in the ear, the swallowed pencil, the light switch, the lamp, the ten days and the visit of Suen come from the file.',
  'O guarda como guia, os nomes que ele dá, as falas, as posições do tabuleiro, os painéis e a lua no elmo de Suen são criação do SCPVerse. A moeda na orelha, o lápis engolido, o interruptor, a luminária, os dez dias e a visita de Suen vêm da ficha.',
)
export const FILE = {
  about: [
    x('Ashur is a real god, or as close as the Foundation can tell: the Assyrian god of the air. He makes wind of more than 500 km/h, commands cyclones and talks to birds. He could leave whenever he liked.', 'Ashur é um deus de verdade, até onde a Fundação sabe dizer: o deus assírio do ar. Faz ventos de mais de 500 km/h, comanda ciclones e conversa com pássaros. Poderia ir embora quando quisesse.'),
    x('He also believes almost anything, as long as he thinks another god is saying it. A coin from behind an ear, a pencil “swallowed” sideways and a light switch have all been accepted as proof.', 'Ele também acredita em quase tudo, desde que ache que quem fala é outro deus. Moeda atrás da orelha, lápis “engolido” de lado e interruptor de luz já foram aceitos como prova.'),
    x('He was found after a bar fight near Gaziantep, in Turkey, when he blew out the front wall of the place.', 'Foi encontrado depois de uma briga de bar perto de Gaziantep, na Turquia, quando derrubou com um sopro a parede da frente.'),
    x('A god he calls Suen turned up once to take him back. When he saw that the staff were looking after Ashur, he was relieved: the others had been taking turns at it for a very long time.', 'Um deus que ele chama de Suen apareceu uma vez para levá-lo embora. Quando viu que a equipe cuidava de Ashur, ficou aliviado: fazia muito tempo que os outros se revezavam nisso.'),
  ],
  contain: [
    x('His cells at Site-81 are furnished as a castle, with torches, furs and a stone fireplace. He thinks he conquered it.', 'As celas dele no Sítio-81 são mobiliadas como um castelo, com tochas, peles e lareira de pedra. Ele acha que o conquistou.'),
    x('The staff answer only to heroic names, and he is always the Mightiest Ashur. The guards wear period armour and have to lose when he wants to spar, because he fights badly and hates to be beaten.', 'A equipe só atende por nome de herói, e ele é sempre o Poderosíssimo Ashur. Os guardas usam armadura de época e têm de perder quando ele quer treinar, porque ele luta mal e detesta ser vencido.'),
    x('A researcher once beat him at checkers. He mourned for ten days, then named that person the greatest champion of the Earth.', 'Uma vez, alguém da pesquisa o venceu nas damas. Ele ficou dez dias de luto e depois deu a essa pessoa o maior título da Terra.'),
  ],
}
