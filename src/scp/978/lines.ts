// SCP-978: every word on the page, in both languages. Teresa keeps the album; the others are waiting for their picture.
import type { Text } from '../../ui/scp-page'
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export type Who = 't' | 'n' | 'b' | 'o' | 'l'
/** What a photograph is of: one of them, two at once, the spider, or only furniture. */
export type Key = Who | 'tn' | 'nb' | 'bo' | 'ol' | 'web' | 'none'
export type Fate = 'give' | 'file' | 'burn'
export type Person = 't' | 'n' | 'o' | 'l'

export const HERE: Text[] = [
  x('Put somebody in the frame and take the picture. It will show what that person wanted to be doing. Then decide who gets to see it.', 'Ponha uma pessoa no quadro e tire a foto. Ela vai mostrar o que essa pessoa queria estar fazendo. Depois decida quem pode ver.'),
  x('Drag the picture onto the person, the album or the red envelope, or just press one of the three. On a keyboard, the arrows aim and Enter presses the button.', 'Arraste a foto até a pessoa, o álbum ou o envelope vermelho, ou aperte um dos três. No teclado, as setas miram e Enter aperta o botão.'),
  x('With two of them in the frame, the camera mixes what they want.', 'Com dois deles no quadro, a câmera mistura o que os dois querem.'),
]

export const NAME: Record<Person, Text> = { t: x('Teresa', 'Teresa'), n: x('Nilo', 'Nilo'), o: x('Otávio', 'Otávio'), l: x('Lia', 'Lia') }

/** Who says it, and what. The key of the voice is 978.<id>. */
const L = (w: Person, en: string, pt: string) => ({ w, t: x(en, pt) })
export const SAY = {
  hello: L('t', 'Put us in the frame and press the button. We’ll smile.', 'Enquadra a gente e aperta o botão. A gente sorri.'),
  two: L('t', 'If two of us fit in one picture, the camera mixes us up.', 'Se couberem dois na mesma foto, a câmera mistura.'),
  three: L('t', 'Give the photo back, catalogue it or ask for it to be destroyed. You choose.', 'Entrega a foto, cataloga ou pede para destruir. Quem escolhe é você.'),
  you: L('t', 'That leaves you. Whoever takes the pictures goes in the album too.', 'Falta você. Quem fotografa também entra no álbum.'),
  yours: L('t', 'It’s yours. We haven’t looked.', 'É sua. A gente não olhou.'),
  // while it develops
  'wait-t': L('t', 'Did I blink?', 'Saí de olho fechado?'),
  'wait-n': L('n', 'Do I look serious enough?', 'Fiquei sério o bastante?'),
  'wait-b': L('o', 'The finch kept nice and still.', 'O tentilhão ficou bem quietinho.'),
  'wait-o': L('o', 'Can you see the tie?', 'Dá para ver a gravata?'),
  'wait-l': L('l', 'It’s just me in it, right?', 'Saí só eu, né?'),
  'wait-tn': L('t', 'Did we both fit?', 'Coubemos os dois?'),
  'wait-nb': L('n', 'The finch chirped right on the click.', 'O passarinho piou bem na hora.'),
  'wait-bo': L('o', 'That finch won’t stop staring at my tie.', 'Esse tentilhão não tira o olho da minha gravata.'),
  'wait-ol': L('o', 'Should we have moved closer?', 'Era para chegar mais perto?'),
  'wait-web': L('t', 'Was that the spider?', 'Fotografou a aranha?'),
  'wait-none': L('t', 'There’s only furniture there.', 'Aí só tem móvel.'),
  // given back
  'give-t': L('t', 'That’s exactly it. Excuse me, these boots are coming off.', 'É isso mesmo. Com licença, vou tirar estas botas.'),
  'give-n': L('n', 'This stays between us. My foot has already started.', 'Isto fica entre nós. O pé já começou sozinho.'),
  'give-b': L('t', 'Open the cage, then. The window’s shut.', 'Então abre a gaiola. A janela está fechada.'),
  'give-o': L('o', 'Nine years in the grey one. The other’s been in my pocket.', 'Nove anos com a cinza. A outra mora no meu bolso.'),
  'give-l': L('l', 'That’s my dad. I still buy two.', 'É o meu pai. Eu ainda compro dois.'),
  'give-tn': L('t', 'Nilo dances and I sleep. That could work.', 'O Nilo dança e eu durmo. Acho que dá certo.'),
  'give-nb': L('n', 'He sings, I dance. Somebody open that cage.', 'Ele canta, eu danço. Abre essa gaiola.'),
  'give-bo': L('o', 'The finch took the grey one! He can keep it.', 'O tentilhão levou a cinza! Pode ficar.'),
  'give-ol': L('l', 'This one goes cold every afternoon. Here, Otávio.', 'Este aqui esfria toda tarde. Toma, Otávio.'),
  // given back before there was anything to see
  'blind-t': L('t', 'You didn’t look. I like you.', 'Entregou sem olhar. Gostei de você.'),
  'blind-n': L('n', 'You saw nothing? Good. Me neither.', 'Você não viu nada? Ótimo. Nem eu.'),
  'blind-o': L('o', 'Before it developed! How very polite.', 'Antes de revelar! Que elegância.'),
  'blind-l': L('l', 'You didn’t look. Thank you.', 'Você não olhou. Obrigada.'),
  // filed
  'file-t': L('t', 'And I’m the one who writes the label. Lovely.', 'E quem escreve a etiqueta sou eu. Que beleza.'),
  'file-n': L('n', 'In the album? With my name on it?', 'No álbum? Com o meu nome?'),
  'file-o': L('o', 'File it, by all means. It’s only a tie.', 'Pode catalogar. É só uma gravata.'),
  'file-l': L('l', 'I didn’t get to see it. Can I ask for it later?', 'Eu nem vi. Posso pedir depois?'),
  // sent upstairs
  'burn-t': L('t', 'Somebody high up has to sign. Until then it stays face down.', 'Alguém lá de cima precisa assinar. Até lá, fica virada para baixo.'),
  'burn-n': L('n', 'Was it that bad?', 'Era tão ruim assim?'),
  'burn-o': L('o', 'Destroy it? What did my tie ever do?', 'Destruir? O que a minha gravata fez?'),
  'burn-l': L('l', 'That’s all right. I think I know who was in it.', 'Tudo bem. Acho que eu sei quem estava nela.'),
  // nothing left to wish for
  'same-t': L('t', 'Just as I am? Then I’m fine here.', 'Saí igual? Então está bom assim.'),
  'same-n': L('n', 'It matches. So this is what I wanted.', 'Bateu. Então era isto que eu queria.'),
  'same-b': L('t', 'It matches. The finch is where he wanted to be.', 'Saiu igual. O tentilhão já está onde queria.'),
  'same-o': L('o', 'Identical. I’ve never looked better.', 'Idêntico. Nunca saí tão bem.'),
  'same-web': L('t', 'So that’s how a spider sees this room.', 'Então é assim que uma aranha vê esta sala.'),
  'same-none': L('t', 'Furniture doesn’t want anything. It comes out right.', 'Móvel não quer nada. Sai certinho.'),
} satisfies Record<string, { w: Person; t: Text }>
export type SayId = keyof typeof SAY

/** What Teresa writes under it, in white pencil. Also what a screen reader hears when the picture is ready. */
export const LABEL: Record<Key, Text> = {
  t: x('Teresa, asleep, feet up.', 'Teresa, dormindo, pés para cima.'),
  n: x('Nilo, dancing.', 'Nilo, dançando.'),
  b: x('The finch, leaving.', 'O tentilhão, de saída.'),
  o: x('Otávio, another tie.', 'Otávio, outra gravata.'),
  l: x('Lia and her father.', 'Lia e o pai dela.'),
  tn: x('Teresa asleep, Nilo leading.', 'Teresa dorme, Nilo conduz.'),
  nb: x('Nilo dancing, finch on his hand.', 'Nilo dança com o tentilhão na mão.'),
  bo: x('The finch leaves with the grey tie.', 'O tentilhão foge com a gravata cinza.'),
  ol: x('Otávio and Lia, one coffee each.', 'Otávio e Lia, um café para cada.'),
  web: x('A small spider, all the web it wanted.', 'Uma aranha pequena, com a teia que queria.'),
  none: x('Furniture. No change.', 'Móveis. Nenhuma mudança.'),
}
export const SAME = x('The photo came out just like the room.', 'A foto saiu igualzinha à sala.')

export const T = {
  h: x('Desire Camera', 'Câmera dos Desejos'),
  stage: x('A waiting room seen through a camera. From left to right: Teresa, who keeps the album; Nilo, a guard; a finch in a cage; Dr. Otávio; and Lia, holding two coffees beside an empty chair.', 'Uma sala de espera vista por uma câmera. Da esquerda para a direita: Teresa, que cuida do álbum; Nilo, da guarda; um tentilhão na gaiola; o doutor Otávio; e Lia, com dois cafés, ao lado de uma cadeira vazia.'),
  aim: x('Aim. The arrows move the frame.', 'Mirar. As setas movem o quadro.'),
  shoot: x('Take the picture', 'Tirar a foto'),
  shootS: x('Take photo', 'Fotografar'),
  turn: x('Turn the camera on you', 'Virar a câmera para você'),
  give: { t: x('Give Teresa the photo', 'Entregar à Teresa'), n: x('Give Nilo the photo', 'Entregar ao Nilo'), b: x('Show the finch the photo', 'Mostrar ao tentilhão'), o: x('Give Otávio the photo', 'Entregar ao Otávio'), l: x('Give Lia the photo', 'Entregar à Lia'), tn: x('Give them the photo', 'Entregar aos dois'), nb: x('Give Nilo the photo', 'Entregar ao Nilo'), bo: x('Give Otávio the photo', 'Entregar ao Otávio'), ol: x('Give them the photo', 'Entregar aos dois') } as Record<string, Text>,
  file: x('Catalogue', 'Catalogar'),
  burn: x('Destroy', 'Destruir'),
  fileL: x('Catalogue the photo in the album', 'Catalogar a foto no álbum'),
  burnL: x('Ask for the photo to be destroyed', 'Pedir a destruição da foto'),
  look: x('Turn the photo over', 'Virar a foto'),
  keep: x('Keep it face down', 'Guardar sem ver'),
  shut: x('Put the photo in the album', 'Pôr a foto no álbum'),
  again: x('Load new film', 'Pôr um filme novo'),
  album: x('The album', 'O álbum'),
  // to the ear
  blank: x('The photo is still grey.', 'A foto ainda está cinza.'),
  shows: x('The photo shows:', 'A foto mostra:'),
  inframe: x('In the frame:', 'No quadro:'),
  bird: x('the finch', 'o tentilhão'),
  web: x('a small spider near the ceiling', 'uma aranha pequena perto do teto'),
  nobody: x('only furniture', 'só móveis'),
  and: x('and', 'e'),
  // under the empty corners
  with: { t: x('Teresa has this one.', 'Está com a Teresa.'), n: x('Nilo has this one.', 'Está com o Nilo.'), b: x('Shown to the finch.', 'O tentilhão já viu.'), o: x('Otávio has this one.', 'Está com o Otávio.'), l: x('Lia has this one.', 'Está com a Lia.'), tn: x('Teresa and Nilo share it.', 'Teresa e Nilo dividem.'), nb: x('Nilo has this one.', 'Está com o Nilo.'), bo: x('Otávio has this one.', 'Está com o Otávio.'), ol: x('It stood by the coffee.', 'Ficou ao lado do café.') } as Record<string, Text>,
  burning: x('Waiting for a signature from high up.', 'Esperando a assinatura lá de cima.'),
  mine: x('You, and what you wanted.', 'Você, e o que você queria.'),
  unseen: x('Yours. Still face down.', 'A sua. Continua virada.'),
  me: x('In the photo, a person seen from behind is sitting among them, the finch on one shoulder and the camera left on the floor. Lia is holding out a coffee.', 'Na foto, uma pessoa de costas está sentada no meio deles, com o tentilhão no ombro e a câmera largada no chão. Lia estende um café.'),
}

export const ABOUT: Text[] = [
  x('A red-and-black instant camera, ordinary in every way until the photo develops. The picture shows whoever was in front of the lens doing what they wanted to be doing at that moment.', 'Uma câmera instantânea vermelha e preta, comum em tudo até a foto revelar. A imagem mostra quem estava na frente da lente fazendo o que queria estar fazendo naquela hora.'),
  x('In the first test the research team smiled and stood still. One doctor came out in a different tie. An assistant came out dressed to leave, and admitted she wanted to go home. Another doctor apologised, deeply embarrassed.', 'No primeiro teste, a equipe de pesquisa sorriu e ficou parada. Um doutor saiu com outra gravata. Uma assistente saiu vestida para ir embora e admitiu que queria ir para casa. Outro doutor pediu desculpas, muito envergonhado.'),
  x('Two wishes in one picture get mixed: a guard dog and its handler, both posing sternly, came out playing fetch. It works on animals too. All that was left of a finch was a wing and some tail at the edge of the photo, beside an open cage.', 'Dois desejos na mesma foto se misturam: um cão de guarda e o tratador, os dois sérios, saíram brincando de buscar. Também funciona com bichos. De um tentilhão sobraram uma asa e um pedaço do rabo na beira da foto, ao lado da gaiola aberta.'),
]
export const CONTAIN: Text[] = [
  x('It lives in a security locker at Site-17, and level 2 is the minimum to handle it. Blackmail, fun and personal use are forbidden, with a personal reminder from an Overseer.', 'Fica num armário de segurança no Site-17, e só o nível 2 para cima pode mexer. É proibido usar para chantagem, diversão ou interesse pessoal, com um lembrete assinado por um Supervisor.'),
  x('Every photo is catalogued with a description of the test. Whoever was photographed may ask for theirs. Destroying one needs a request handled by level 4. A doctor adds that wanting something in a photo does not mean anyone will do it.', 'Toda foto é catalogada com a descrição do teste. Quem foi fotografado pode pedir a sua. Para destruir, é preciso um pedido ao nível 4. Um doutor lembra que aparecer querendo uma coisa não quer dizer que a pessoa vá fazer.'),
]
export const OURS = x('Teresa, Nilo, Otávio, Lia, her father, the waiting room, what each of them wishes for, their acting on a photo once they have it, the photo that then matches the room, and the picture of you are SCPVerse creations. The different tie, the finch at the edge of the photo and the spider’s web come from the file.', 'Teresa, Nilo, Otávio, Lia, o pai dela, a sala de espera, o que cada um deseja, o que fazem depois de receber a foto, a foto que então sai igual à sala e o seu retrato são criação do SCPVerse. A outra gravata, o tentilhão na beira da foto e a teia da aranha vêm da ficha.')
export const WARN = x('The original mentions animals mating, and leaves a few results censored.', 'O original cita animais acasalando e deixa alguns resultados censurados.')
