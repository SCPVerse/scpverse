// SCP-2337: every word of the page. What he says here is what will be recorded (pesquisa/falas/2337.json is made from
// this file). The two languages have different jokes and the same answers: a rhyme does not survive a translation.
import type { Text } from '../../ui/scp-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
/** A line of his, one row of the air for each "/". "·" parts two words that hang separately, "*" marks the ones that rhyme,
 *  "!" the cack. The marks never reach the screen. */
export interface Say { t: Text; how: string }
const s = (en: string, pt: string, how: string): Say => ({ t: x(en, pt), how })
export const plainOf = (t: string) => t.replace(/[·/]/g, ' ').replace(/(^| )!(?=\S)/g, '$1').replace(/\*/g, '')

/** What the form asks, what he answers, and what the visitor writes down after understanding it. */
export interface Ask { q: Text; ask: Text; say: Say; got: Text }
const FIRST: Ask[] = [
  {
    q: x('Name', 'Nome'), ask: x('Ask his name', 'Perguntar o nome'),
    say: s('!Cack!/Doctor·Spanko,/diploma,·galoshes!/I mends a *bite,/I shoos a *fright,/I stops a *fight!', '!Cack!/Doutor·Spanko,/diploma·e galocha!/Cuido de·*barriga,/tiro·*lombriga,/aparto·*briga!', 'introducing himself from the middle of a circus ring'),
    got: x('Doctor. Treats bites and stops fights.', 'Doutor. Cura barriga e aparta briga.'),
  },
  {
    q: x('Occupation', 'Ocupação'), ask: x('Ask what he does', 'Perguntar o que ele faz'),
    say: s('Full·waiting room!/In comes the *jaws,/in comes the *claws,/!cack!/I lifts·a wing/and they all *pause!', 'Consultório·cheio!/Vem o·*dentudo,/vem o·*cascudo,/!cack!/Levanto·a asa/e o porão·fica *mudo!', 'a very busy, very proud doctor'),
    got: x('He sees the ones with jaws and claws. They go quiet for him.', 'Atende os de dente e os de casca. Eles ficam quietos.'),
  },
  {
    q: x('Why do they want to meet him?', 'Por que querem conhecer o doutor?'), ask: x('Ask why', 'Perguntar por quê'),
    say: s('A secret!·Softly!/How was your *day?/!cack!/I lets them *say/and there I *stay!', 'Segredo!·Baixinho!/Pergunto·do *jantar,/!cack!/deixo o bicho·*falar/e fico até·*acabar!', 'telling a secret, sure that he is whispering'),
    got: x('He asks how they are and listens to the end.', 'Pergunta como eles estão e escuta até o fim.'),
  },
]
const NEWS: Ask[] = [
  {
    q: x('News from below', 'Novidades lá de baixo'), ask: x('Ask about the ones below', 'Perguntar dos de baixo'),
    say: s('Basement·bulletin!/Toothy one·in *bed,/scaly one·well *fed,/!cack!/long one·wants a pat/on the·*head!', 'Boletim·do subsolo!/Os dentes·de *pijama,/a casca·na *cama,/!cack!/e o comprido·hoje/sem·*drama!', 'reading the news on the radio'),
    got: x('The ones below are well, and in bed early.', 'Os de baixo vão bem e já foram dormir.'),
  },
  {
    q: x('And when they fight?', 'E quando eles brigam?'), ask: x('Ask about the fights', 'Perguntar das brigas'),
    say: s('Down below,·a *rumble!/I, from·up here,/!cack!/sends down·a *mumble/and one by one/they·*tumble!', 'Lá embaixo,·*trovão!/Eu, daqui·de cima,/!cack!/mando uma·*canção/e tudo vira·*colchão!', 'a war story, with the ending he likes best'),
    got: x('He sings. They lie down.', 'Ele canta. Eles se deitam.'),
  },
  {
    q: x('Complaints', 'Reclamações'), ask: x('Ask for complaints', 'Perguntar se falta algo'),
    say: s('None!·Lovely walls!/I would love·a *chat,/!cack!/an ear·in a *hat,/a pink·wobble-string,/how about·*that!', 'Nenhuma!·Sala fofa!/Só falta·*prosa,/!cack!/orelha·*generosa/e cordinha/*cor-de-rosa!', 'dictating a letter to a very good hotel'),
    got: x('Wants more conversation. And more gummy worms.', 'Quer mais conversa. E mais minhoca de goma.'),
  },
]
export const SETS = [FIRST, NEWS]

/** The titles he gives. None of them says anything about who receives it. */
export const TITLES: Text[] = [
  x('Commodore Lettuce', 'Comodoro de Alface'), x('Your Majesty of the Crank', 'Majestade da Manivela'), x('Admiral Soup', 'Almirante de Sopa'),
  x('Authority on Umbrellas', 'Autoridade em Guarda-Chuva'), x('President of Pudding', 'Presidente do Pudim'), x('Excellency of String', 'Excelência do Barbante'),
]
export const SAY = {
  hello: s('Good·morning!/What handsome·orange ears!', 'Bom dia!/Que lindas/orelhas·laranja!', 'meeting the neighbour of his dreams'),
  worm: s('One wobble-string,/for manners/and for swing!', 'Cordinha·de doce,/por gentileza/e por esperteza!', 'asking for something he is sure to get'),
  worm1: s('Look!·A wobble-string!/Where did it·come from?', 'Olha só!·Uma cordinha!/De onde·ela veio?', 'surprised; he asked for it four seconds ago'),
  worm2: s('Another one!/What a rainy·season!', 'Mais uma!/Está chovendo·cordinha!', 'surprised all over again'),
  pity: s('A pity./I liked·your accent.', 'Que pena./Eu gostava·do seu sotaque.', 'let down, polite about it'),
  sorry: s('Forgiven,/bygone,/breadcrumbed!/Onwards!', 'Perdoado,/passado,/empanado!/Seguimos!', 'all forgotten, at once'),
  poke1: s('I keep·my voice down./It is·my throat.', 'Ando falando/muito baixo./É a garganta.', 'confiding; he believes it'),
  poke2: s('That noise?/Must be·the wind!', 'Esse barulho?/Deve ser·o vento!', 'looking round for who did it'),
  poke3: s('This grass/is a very·good year!', 'Este capim/é de uma·bela safra!', 'a wine expert'),
  rounds: s('For·my patients!', 'Para os·meus pacientes!', 'clearing his throat before an opera'),
} satisfies Record<string, Say>
export type Key = keyof typeof SAY
export const helloBack = (t: Text): Say => ({ t: x(`${t.en}!/I missed·your ears!`, `${t['pt-BR']}!/Que saudade/dessas orelhas!`), how: 'an old friend across a railway station' })
export const bye = (t: Text): Say => ({ t: x(`Come back soon, ${t.en}!`, `Volte logo, ${t['pt-BR']}!`), how: 'waving from the window of a train' })
/** The song. It has no sense at all, and that is known. */
export const YODEL = ['Yo', 'lo', 'lei', 'hi', 'ti', 'lei', 'ho', 'o']
export const YODEL_PT = ['Io', 'do', 'lei', 'i', 'ti', 'lei', 'ô', 'ô']

/** The keeper. She never speaks: here, nobody would hear her. */
export const CARD = {
  open: x('OPEN THEM A LITTLE', 'AFROUXE UM POUCO'),
  shut: x('CLOSE THEM A LITTLE', 'APERTE UM POUCO'),
  chest: x('CHEST UP? CLOSE!', 'ENCHEU O PEITO? APERTE!'),
  rhyme: x('CATCH THE ONES THAT RHYME', 'PEGUE AS QUE RIMAM'),
  next: x('ASK THE NEXT ONE', 'FAÇA A PRÓXIMA'),
  gift: x('IT IS NOT A PRIZE. HE LIKES IT.', 'NÃO É PRÊMIO. ELE GOSTA.'),
  jar: x('THE JAR IS YOURS TOO', 'O POTE É SEU TAMBÉM'),
  dont: x('DO NOT REPEAT THAT', 'NÃO REPITA ISSO'),
  sorry: x('SAY SORRY. NORMALLY.', 'PEÇA DESCULPA. NORMAL.'),
  out: x('OUTSIDE. NOW.', 'LÁ FORA. AGORA.'),
  each: x('OPEN THEIR SPEAKERS', 'ABRA O SOM DELES'),
} satisfies Record<string, Text>
export type CardKey = keyof typeof CARD

export const T = {
  h1: x('Dr. Spanko', 'Dr. Spanko'),
  note1: x('He only wants a chat. When he was captured, his “hello” hurt the ears of three agents.', 'Ele só quer conversar. Na captura, um “olá” dele machucou os ouvidos de três agentes.'),
  note2: x('He does not know that he is loud. Do not imitate the way he talks.', 'Ele não sabe que fala alto. Não imite o jeito dele.'),
  by: x('The keeper', 'A tratadora'),
  put: x('Put the ear muffs on', 'Pôr os abafadores'),
  slider: x('Ear muffs', 'Abafadores'),
  vShut: x('closed: you hear nothing', 'fechados: não dá para ouvir'), vLow: x('almost: the words are a blur', 'quase: as palavras estão borradas'), vGood: x('just right: you can understand him', 'no ponto: dá para entender'), vOpen: x('too open: the words are breaking up', 'abertos demais: as palavras se desmancham'),
  form: x('Interview', 'Entrevista'),
  him: x('The corncrake', 'O codornizão'), keeper: x('The keeper holds up a card', 'A tratadora mostra um cartão'),
  jar: x('Give him a gummy worm', 'Dar uma minhoca de goma'),
  mine: x('…cack?', '…cack?'), mine2: x('Cack! I doctors too!', 'Cack! Eu doutoro também!'),
  sorry: x('Sorry, doctor', 'Desculpe, doutor'),
  send: x('Ask him to send them a message', 'Pedir um recado para eles'),
  hint: x('three words that rhyme', 'três palavras que rimam'),
  c0: x('The jaws', 'O dentudo'), c1: x('The claws', 'O cascudo'), c2: x('The long one', 'O comprido'), c3: x('The unseen one', 'O que não se vê'),
  speaker: x('open the speaker', 'abrir o alto-falante'), listening: x('listening', 'escutando'),
  who: x('Interview by', 'Entrevista feita por'), names: x('the name he gave you', 'o nome que ele deu a você'),
  again: x('Put the ear muffs back on', 'Pôr os abafadores de novo'),
  half: x('Your form is still in there.', 'A sua folha ficou lá dentro.'),
} satisfies Record<string, Text>
/** What is told to somebody who does not see the picture. */
export const TELL = {
  room: x('A padded room with tall dry grass. A small brown bird walks out of it and stops in front of you.', 'Uma sala acolchoada, com capim seco e alto. Um pássaro marrom, pequeno, sai do meio dele e para na sua frente.'),
  chest: x('He fills his chest. The grass leans towards him.', 'Ele enche o peito. O capim se inclina para ele.'),
  blast: x('The grass lies flat.', 'O capim deita.'),
  burst: x('Some words break into letters and fly off. He will say them again.', 'Algumas palavras se desmancham em letras e voam. Ele vai dizer de novo.'),
  says: x('He says', 'Ele diz'),
  got: x('You write', 'Você escreve'),
  away: x('He shuts his beak and turns his back. Nothing in the room moves.', 'Ele fecha o bico e vira de costas. Nada se mexe na sala.'),
  back: x('He turns round again.', 'Ele se vira de volta.'),
  eats: x('He swallows the worm whole and hops.', 'Ele engole a minhoca inteira e dá um pulo.'),
  look: x('He looks at you, let down.', 'Ele olha para você, sem graça.'),
  below: x('You are outside. On the wall, four screens: four cells full of banging. He starts to yodel behind the door.', 'Você está do lado de fora. Na parede, quatro telas: quatro celas cheias de batidas. Ele começa a cantar à tirolesa atrás da porta.'),
  calm: x('goes quiet, comes to the bars and sits down', 'se aquieta, vem até a grade e se senta'),
  all: x('All four listen. Two of them hum along.', 'Os quatro escutam. Dois cantarolam junto.'),
}
export const CAPS = {
  chest: x('he fills his chest', 'ele enche o peito'), cack: x('CACK, a long way off', 'CACK, bem longe'), talk: x('muffled talking', 'fala abafada'), quiet: x('silence', 'silêncio'),
  gulp: x('gulp', 'um gole'), bang: x('banging on bars', 'batidas na grade'), song: x('yodelling behind a padded door', 'canto tirolês atrás de uma porta acolchoada'), hum: x('something very large hums along', 'uma coisa muito grande cantarola junto'),
}
export const HERE = [
  x('Put the ear muffs on, open them just enough to understand him, and catch the words that rhyme: together they answer the form.', 'Ponha os abafadores, afrouxe só o bastante para entender e pegue as palavras que rimam: juntas, elas respondem à folha.'),
  x('Drag either ear muff, or use the arrow keys. They stay where you leave them. Too open and the words fly apart; he says them again as often as it takes.', 'Arraste qualquer um dos abafadores ou use as setas. Eles ficam onde você deixar. Se abrir demais, as palavras se desmancham, e ele repete quantas vezes precisar.'),
  x('Touch a word to write it down. The jar has gummy worms: give him one whenever you like. It changes nothing in the answers.', 'Toque em uma palavra para anotar. O pote tem minhocas de goma: dê quando quiser. Isso não muda nenhuma resposta.'),
]
export const FILE = {
  contain: [
    x('He lives in a soundproof habitat for birds and travels in a soundproof crate. Whoever works with him wears heavy ear protection.', 'Vive em um viveiro à prova de som e viaja em uma caixa à prova de som. Quem trabalha com ele usa proteção pesada nos ouvidos.'),
    x('He does not need to eat, but gets gummy worms whenever he asks. They are never held back as a reward: he does not connect cause and effect, and the only one who gets upset is the staff.', 'Não precisa comer, mas ganha minhocas de goma sempre que pede. Elas não servem de prêmio: ele não liga a causa ao efeito, e quem se irrita é a equipe.'),
    x('Since 5 December 2014 the staff must not imitate the way he talks. He understands some English.', 'Desde 5 de dezembro de 2014, a equipe não deve imitar o jeito dele falar. Ele entende um pouco de inglês.'),
  ],
  about: [
    x('A male corncrake, a small field bird, who thinks and speaks. Nothing he says comes out below 90 decibels. He does not know it, and he is friendly.', 'Um codornizão macho, ave pequena do campo, que pensa e fala. Nada do que ele diz sai abaixo de 90 decibéis. Ele não sabe disso e é simpático.'),
    x('It sounds like a jumble of words. Listen closely and there is sense in it, made of hints, metaphors, rhymes and the word “cack” dropped in anywhere. He answers to Dr. Spanko.', 'Parece uma salada de palavras. Prestando atenção, há sentido, feito de indiretas, metáforas, rimas e um “cack” enfiado em qualquer lugar. Ele atende por Dr. Spanko.'),
    x('He was found in a field in Sussex, England. The blasts that hurt three agents during the capture were his attempt to start a conversation.', 'Foi achado em um campo de Sussex, na Inglaterra. Os estrondos que feriram três agentes na captura eram ele tentando puxar conversa.'),
    x('Several thinking creatures held by the Foundation know of him and would like to meet him, some of the most dangerous among them. The reason is not understood. He was proposed for Keter because of it; the answer was no, since he cooperates.', 'Várias criaturas inteligentes presas pela Fundação já ouviram falar dele e querem conhecê-lo, inclusive algumas das mais perigosas. O motivo não está claro. Por isso propuseram a classe Keter, e a resposta foi não, porque ele coopera.'),
    x('In one interview he was asked about them and yodelled for three minutes. He was hostile only once: when the interviewer imitated him.', 'Em uma entrevista perguntaram sobre elas, e ele cantou à tirolesa por três minutos. Só foi hostil uma vez: quando o entrevistador o imitou.'),
  ],
}
export const OURS = x('An SCPVerse creation: everything he says here, the ear muffs you open and close, the form, the reason the others like him, the keeper and her cards, the four cells that go quiet and the titles. In the article, he answers an imitation by attacking; here he turns his back.', 'Criação do SCPVerse: tudo o que ele diz aqui, os abafadores que você abre e fecha, a folha, o motivo de os outros gostarem dele, a tratadora e os cartões, as quatro celas que se aquietam e os títulos. Na ficha, ele responde à imitação atacando; aqui, vira de costas.')
