// SCP-105: everything that is said and written on the page, in both languages. The spoken lines are also in
// pesquisa/falas/105.json, with the same words.
import type { Text } from '../../ui/scp-page'
import type { How, Id } from './scp105-reach'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Who = 'iris' | 'doc'
export const SAY = {
  // ---- the visit begins
  rules: ['doc', x('Good afternoon. The camera is out of the safe for one day. It stays with you, never with her. Those are the rules.', 'Boa tarde. A câmera saiu do cofre por um dia. Ela fica com você, nunca com ela. São as regras.')],
  hello: ['iris', x('I am not allowed to touch it. So you take the pictures.', 'Eu não posso encostar na câmera. Então quem fotografa é você.')],
  frame: ['iris', x('That is the room next door. The painting has been crooked for weeks and I only get to look at it. Photograph it for me?', 'Aquela é a sala ao lado. O quadro está torto há semanas, e daqui eu só posso olhar. Tira uma foto dele para mim?')],
  clock: ['iris', x('Now the clock on the little table. It has stopped. The key is at the back of it.', 'Agora o relógio da mesinha. Ele parou. A chave da corda fica atrás.')],
  knight: ['iris', x('This one is for me. The white knight from my chess set rolled under the sideboard. I have been playing with a bottle cap in its place.', 'Este é para mim. O cavalo branco do meu xadrez rolou para baixo do aparador. Estou jogando com uma tampinha no lugar dele.')],
  // ---- a photo in her hand
  alive: ['iris', x('Look. In your hand it is paper. In mine, it is now.', 'Olhe. Na sua mão é papel. Na minha, é agora.')],
  far: ['iris', x('I can see it. But I only reach what you could have reached from where you stood. Go closer.', 'Estou vendo. Mas eu só alcanço o que você alcançaria de onde tirou a foto. Chegue mais perto.')],
  short: ['iris', x('Nearly. One more step and I have it.', 'Foi por pouco. Mais um passo e eu pego.')],
  outFrame: ['iris', x('The picture is fine. The painting is just not in it.', 'A foto ficou boa. Só que o quadro não está nela.')],
  outClock: ['iris', x('The clock was left out of this one.', 'O relógio ficou de fora desta.')],
  outKnight: ['iris', x('I cannot see the knight in this one. It is down on the floor, under the sideboard.', 'Não vejo o cavalo nesta. Ele está no chão, embaixo do aparador.')],
  outClockKey: ['iris', x('The clock is there, but the key was left out of the picture.', 'O relógio está aí, mas a chave ficou de fora da foto.')],
  front: ['iris', x('From here I only touch the face. The key is on the other side, and my hand does not go round. You can.', 'Daqui eu só encosto nos ponteiros. A chave fica do outro lado, e a minha mão não dá a volta. Você dá.')],
  under: ['iris', x('The sideboard is in the way. Try from down there, close to the floor.', 'O aparador está na frente. Tente lá de baixo, perto do chão.')],
  between: ['iris', x('There is something in the way. Try from another side.', 'Tem uma coisa no caminho. Tente de outro lado.')],
  okFrame: ['iris', x('There. Straight. That bothered me more than I like to admit.', 'Pronto, retinho. Aquilo me incomodava mais do que eu gosto de admitir.')],
  okClock: ['iris', x('It has the wrong time, but it is going again.', 'A hora está errada, mas ele voltou a andar.')],
  okKnight: ['iris', x('Got it. I left it on the carpet. Somebody bring it to me, please.', 'Achei. Deixei no tapete. Alguém traz para mim, por favor?')],
  bring: ['doc', x('I will get it.', 'Eu busco.')],
  okPlant: ['iris', x('This plant was about to fall. I moved it back from the edge.', 'Esta planta ia cair. Puxei para longe da beira.')],
  radioOn: ['iris', x('It has been a long time since I was the one who chose the music.', 'Faz tempo que não sou eu quem escolhe a música.')],
  radioOff: ['iris', x('That is enough waltz.', 'Chega de valsa.')],
  lampOn: ['iris', x('Now it almost looks like somebody’s house.', 'Agora parece quase a casa de alguém.')],
  lampOff: ['iris', x('Lights out over there.', 'Apaguei a luz de lá.')],
  // ---- the envelope
  envelope: ['doc', x('This came from another department. I was only told to hand it over.', 'Isto veio de outro departamento. Só me mandaram entregar.')],
  no: ['iris', x('No. I straighten paintings and wind clocks. I do not do this.', 'Não. Eu endireito quadro e dou corda em relógio. Isto eu não faço.')],
  never: ['iris', x('They have asked me before, more politely than you. The answer is the same.', 'Já me pediram isso antes, com mais jeito. A resposta é a mesma.')],
  blurred: ['doc', x('I will write that the photo came out blurred.', 'Vou escrever que a foto saiu tremida.')],
  knew: ['iris', x('I know those envelopes. Thank you for not handing me what was in it.', 'Eu conheço esses envelopes. Obrigada por não me passar o que tinha nele.')],
  over: ['doc', x('We are done for today. The camera goes back to the safe.', 'Acabamos por hoje. A câmera volta para o cofre.')],
  // ---- the sea
  sea: ['iris', x('Before you go. This one is mine, from an ordinary camera. I can do almost nothing with it. Hold it first.', 'Antes de você ir. Esta é minha, de uma câmera comum. Com ela eu não faço quase nada. Segure você primeiro.')],
  waves: ['iris', x('It began like this. I looked at a photo of the sea, and the waves were moving.', 'Começou assim. Eu olhei uma foto do mar, e as ondas estavam andando.')],
  still: ['iris', x('With you it goes quiet. I like that too.', 'Com você ela fica quieta. Também gosto.')],
} satisfies Record<string, [Who, Text]>
export type SayKey = keyof typeof SAY

/** What she says when a photo is not enough. */
export const whyNot = (id: Id, how: How, by?: string, clockSeen = false): SayKey =>
  how === 'far' ? 'far' : how === 'short' ? 'short' : how === 'behind' ? (id === 'clock' && by === 'clock' ? 'front' : id === 'knight' && by === 'board' ? 'under' : 'between') : id === 'clock' ? (clockSeen ? 'outClockKey' : 'outClock') : id === 'knight' ? 'outKnight' : 'outFrame'

/** From the door, while you are in the room and nothing happens. */
export const DOOR: Text[] = [
  x('You can go right up to things. Nobody will mind.', 'Pode chegar bem perto das coisas. Ninguém vai reclamar.'),
  x('Think of her arm. Where would you have to stand to touch it?', 'Pense no braço dela. Onde você precisaria estar para encostar?'),
  x('You can go round things, and you can kneel.', 'Dá para ir por trás das coisas, e dá para abaixar.'),
]

const en = {
  title: 'Iris', iris: 'Iris', doc: 'Researcher', stage: 'The visiting room', window: 'The room next door, through the window', go: 'Go on',
  camera: 'Pick up the camera', shoot: 'Take the picture', shootOf: (t: string) => `Photograph ${t}`, low: 'Crouch', high: 'Stand up',
  things: { frame: 'the painting', clock: 'the clock', knight: 'the knight', plant: 'the plant', radio: 'the radio', lamp: 'the lamp' } as Record<Id, string>,
  take: 'Take it to Iris', again: 'Take another', give: 'Give Iris the photo', back: 'Back to Iris without a photo',
  photo: 'The photo. Drag it to Iris, or press Enter to give it to her', open: 'Open the envelope', refuse: 'Send it back', show: 'Show it to Iris', insist: 'Ask her once more',
  slip: 'One push is enough. Do not ask why.', seaBack: 'Take the photo back', seaKeep: 'Say goodbye', seaNote: 'the sea, any day',
  endSea: 'The camera went back to the safe. The photo of the sea stayed with you, and with you it does not move.',
  endCold: 'The camera went back to the safe. On the other side of the glass the painting is still straight, and the clock is still going.',
  restart: 'Ask for another day with the camera', noGl: 'This room needs 3D, and this browser did not open it. The file is below.',
  live: 'The photo in her hand is moving.', sees: 'A hand comes out of the air in the room next door.',
}
export type Words = typeof en
export const T: Record<'en' | 'pt-BR', Words> = {
  en,
  'pt-BR': {
    title: 'Iris', iris: 'Iris', doc: 'Pesquisador', stage: 'A sala de visita', window: 'A sala ao lado, pela janela', go: 'Continuar',
    camera: 'Pegar a câmera', shoot: 'Tirar a foto', shootOf: (t) => `Fotografar ${t}`, low: 'Abaixar', high: 'Levantar',
    things: { frame: 'o quadro', clock: 'o relógio', knight: 'o cavalo', plant: 'a planta', radio: 'o rádio', lamp: 'o abajur' },
    take: 'Levar para a Iris', again: 'Tirar outra', give: 'Dar a foto à Iris', back: 'Voltar sem foto',
    photo: 'A foto. Arraste até a Iris, ou aperte Enter para dar a ela', open: 'Abrir o envelope', refuse: 'Devolver', show: 'Mostrar à Iris', insist: 'Pedir mais uma vez',
    slip: 'Um empurrão basta. Não pergunte o motivo.', seaBack: 'Pegar a foto de volta', seaKeep: 'Se despedir', seaNote: 'o mar, um dia qualquer',
    endSea: 'A câmera voltou para o cofre. A foto do mar ficou com você, e com você ela não se mexe.',
    endCold: 'A câmera voltou para o cofre. Do outro lado do vidro, o quadro continua reto e o relógio continua andando.',
    restart: 'Pedir outro dia com a câmera', noGl: 'Esta sala precisa de 3D, e este navegador não abriu. A ficha está logo abaixo.',
      live: 'A foto na mão dela está se mexendo.', sees: 'Uma mão sai do ar na sala ao lado.',
  },
}
export const HERE = [
  x('Take the camera to the room next door, photograph what Iris asks for, and give her the photo. She puts her hand into it and touches what is there.', 'Leve a câmera até a sala ao lado, fotografe o que a Iris pedir e dê a foto a ela. Ela põe a mão na foto e mexe no que está lá.'),
  x('She only reaches what you would reach from the spot where you took the picture. The side you choose matters, and so does the height.', 'Ela só alcança o que você alcançaria do lugar onde tirou a foto. O lado que você escolhe faz diferença, e a altura também.'),
  x('In the room: the mouse looks, W A S D walks, C crouches, a click or E takes the picture. With arrows only, turn to the thing and press E: the camera finds the height. On a phone, the left thumb walks and the right one looks.', 'Na sala: o mouse olha, W A S D anda, C abaixa, clique ou E tira a foto. Só com as setas, vire para a coisa e aperte E: a câmera acerta a altura. No celular, o polegar esquerdo anda e o direito olha.'),
]
export const FILE = {
  about: [
    x('Iris Thompson, a woman with nothing unusual about her until she holds a photo taken with one particular camera, a 1982 Polaroid. In her hands, and only in hers, the picture shows the place as it is right now.', 'Iris Thompson, uma mulher sem nada de estranho até segurar uma foto tirada com uma certa câmera, uma Polaroid de 1982. Nas mãos dela, e só nas dela, a imagem mostra o lugar como está agora.'),
    x('She can put a hand through the photo and move what is there. She reaches as far as somebody standing where the photo was taken. Whoever is in the place sees a hand come out of nothing.', 'Ela consegue passar a mão pela foto e mexer no que está lá. Alcança o que alcançaria alguém parado onde a foto foi tirada. Quem está no lugar vê uma mão surgir do nada.'),
    x('Photos from other cameras give her very little. For everybody else, the camera and its photos are ordinary.', 'Fotos de outras câmeras rendem muito pouco para ela. Para todas as outras pessoas, a câmera e as fotos dela são comuns.'),
    x('The Foundation used her as a scout on more than twenty missions. When they pressed her to kill, she refused, said the gift was gone and tried to escape.', 'A Fundação usou Iris como observadora em mais de vinte missões. Quando insistiram para que ela matasse, ela se recusou, disse que tinha perdido o dom e tentou fugir.'),
  ],
  contain: [
    x('She lives at Site-17 with a tracker, and may spend time with approved staff for as long as she cooperates.', 'Ela mora no Site-17 com um rastreador, e pode conviver com funcionários aprovados enquanto cooperar.'),
    x('Her camera is locked in a safe at another Site, Site-19. Today she is not allowed near it, and any other camera needs a permission.', 'A câmera dela fica trancada num cofre em outro lugar, o Site-19. Hoje ela não pode chegar perto, e qualquer outra câmera precisa de autorização.'),
  ],
}
export const OURS = x('The one-day permission, the two rooms, the painting, the clock, the knight, the envelope and everything said here are SCPVerse’s own. In the file she is kept away from the camera.', 'A autorização de um dia, as duas salas, o quadro, o relógio, o cavalo, o envelope e tudo o que se diz aqui são criação do SCPVerse. Na ficha, ela não pode chegar perto da câmera.')
