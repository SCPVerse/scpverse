// The house you filled: who does what in the night. Pure data, no drawing. Each resident has a list of rules in order and
// the first that fits is the morning. `what` is ours, caused by the visitor's own choices; `fact` is what the file says.
// Every fact was read on the SCP Wiki on 25/12/2026. The text about SCP-426 is in the first person on purpose, in both languages.
import type { Text } from '../../ui/scp-page'

export type Id = '999' | '2006' | '1370' | '5031' | '426' | '871' | '131' | '529' | '066' | '173' | '650' | '096'
export type Room = 'mine' | 'next' | 'hall' | 'living' | 'kitchen'
/** Where a figure stands: the room, x in the drawing, how far above the floor, and its pose. */
export interface Spot { r: Room; x: number; up?: number; pose?: string; flip?: boolean }
export interface Morning { key: string; what: Text; fact: Text; at?: Spot; show?: string[] }
interface Rule { key: string; when?: (c: Case) => boolean; what: [string, string]; fact: [string, string]; at?: Spot | ((c: Case) => Spot); show?: string[] }

/** The four rooms, in the order they are filled, and who may ask for each. */
export const ROOMS: { room: Exclude<Room, 'mine'>; ids: Id[] }[] = [
  { room: 'next', ids: ['999', '2006', '1370'] },
  { room: 'kitchen', ids: ['5031', '871', '426'] },
  { room: 'living', ids: ['131', '529', '066'] },
  { room: 'hall', ids: ['173', '096', '650'] },
]
export const homeOf = (id: Id): Room => ROOMS.find((r) => r.ids.includes(id))!.room
export const PLACE: Record<Room, [string, string]> = {
  mine: ['in your room', 'no seu quarto'], next: ['in the room next to yours', 'no quarto ao lado'], hall: ['in the corridor', 'no corredor'],
  living: ['in the living room', 'na sala'], kitchen: ['in the kitchen', 'na cozinha'],
}
/** Where the visitor stands in each room. */
export const YOU: Record<Room, number> = { mine: 548, next: 306, hall: 588, living: 300, kitchen: 482 }

export interface Case { has: (id: Id) => boolean; eye: Room; late: boolean; pods: Room | null; dead: boolean }
/** The house and the place of your eyes. `late`: at three in the morning you changed your mind. */
export function caseOf(ids: Id[], eye: Room, late = false): Case {
  const has = (id: Id) => ids.includes(id)
  // the Eye Pods sit in front of what must be watched; near danger they circle the feet of whoever they are fond of
  const pods = !has('131') ? null : has('173') ? 'hall' : has('096') ? eye : has('5031') ? 'kitchen' : 'hall'
  const dead = (has('173') && !pods && eye !== 'hall' && !(has('999') && eye === 'next')) || (has('096') && !pods && eye === 'hall')
  return { has, eye, late, pods, dead }
}
/** SCP-650 is free to move when no eye rests on it. */
export const loose = (c: Case) => c.has('650') && c.pods !== 'hall' && c.eye !== 'hall'
/** SCP-5031 cannot exist while something looks at it. */
export const unseen = (c: Case) => c.has('5031') && c.eye !== 'kitchen' && c.pods !== 'kitchen'
/** Who SCP-1370 fights tonight. */
const foe = (c: Case) => (loose(c) ? '650' : c.eye === 'next' ? 'you' : c.has('173') ? '173' : c.has('426') ? '426' : c.has('529') ? '529' : c.has('066') ? '066' : '131')
const beside = (c: Case, d: number, more: Partial<Spot> = {}): Spot => ({ r: c.eye, x: YOU[c.eye] + d, ...more })

const RULES: Record<Id, Rule[]> = {
  '173': [
    { key: 'pods', when: (c) => c.pods === 'hall', at: { r: 'hall', x: 118 },
      what: ['It was in the same place at dawn, with the two Eye Pods sitting in front of it.', 'Amanheceu no mesmo lugar, com os dois Eye Pods sentados na frente dela.'],
      fact: ['It only moves when nobody is looking. That is why three people go into the cell together, and two of them do nothing but watch.', 'Ela só se mexe quando param de olhar. Por isso entram três pessoas juntas na cela, e duas só vigiam.'] },
    { key: 'late', when: (c) => c.eye === 'hall' && c.late, at: { r: 'hall', x: 478 },
      what: ['At three you went to look. It was at the foot of the stairs to your room, and it stayed there until dawn while you shut one eye at a time.', 'Às três você foi olhar. Ela estava ao pé da escada do seu quarto e ficou ali até clarear, com você fechando um olho de cada vez.'],
      fact: ['The rule asks for two people watching, so that one can warn the other before blinking. You had only yourself to warn.', 'A regra pede duas pessoas vigiando, para uma avisar a outra antes de piscar. Você só tinha a si para avisar.'] },
    { key: 'you', when: (c) => c.eye === 'hall', at: { r: 'hall', x: 118 },
      what: ['You spent the night in front of it, shutting one eye at a time. It did not leave its place.', 'Você passou a noite na frente dela, fechando um olho de cada vez. Ela não saiu do lugar.'],
      fact: ['The rule asks for two people watching, so that one can warn the other before blinking. You had only yourself to warn.', 'A regra pede duas pessoas vigiando, para uma avisar a outra antes de piscar. Você só tinha a si para avisar.'] },
    { key: 'slime', when: (c) => !c.dead, at: { r: 'next', x: 92 },
      what: ['The door opened at three, and SCP-999 threw itself in front of you. You woke up looking at the statue, stuck in the slime halfway to your bed.', 'A porta abriu às três, e o SCP-999 se jogou na sua frente. Você acordou de olho na estátua, presa na gosma no meio do caminho.'],
      fact: ['It attacks by the neck. SCP-999 has no neck.', 'Ela ataca pelo pescoço. O SCP-999 não tem pescoço.'] },
    { key: 'dead', at: (c) => beside(c, c.eye === 'mine' ? -62 : 0),
      what: ['It is {place}, standing where you were. You did not come down for breakfast.', 'Ela está {place}, parada onde você estava. Você não apareceu para o café.'],
      fact: ['As soon as nobody looks, it moves, and it attacks by the neck. For those who work near the cell, the sound of stone being dragged is normal.', 'Assim que param de olhar, ela anda, e ataca pelo pescoço. O barulho de pedra arrastando já é normal para quem trabalha perto da cela.'] },
  ],
  '650': [
    { key: 'pods', when: (c) => c.pods === 'hall', at: { r: 'hall', x: 140, pose: 'up' },
      what: ['It spent the night with its arms in the air and the Eye Pods in front of it.', 'Passou a noite de braços para cima, com os Eye Pods na frente.'],
      fact: ['While somebody looks, this is the pose it holds. The file asks for three people watching, in a room with comfortable light.', 'Enquanto alguém olha, a pose dela é essa. A ficha pede três pessoas vigiando, numa sala de luz confortável.'] },
    { key: 'bot', when: (c) => c.has('1370') && loose(c), at: { r: 'next', x: 96, pose: 'huddle' },
      what: ['It was curled up in a corner of the room next to yours, as if it were terrified of Pesterbot.', 'Estava encolhida num canto do quarto ao lado, como se morresse de medo do Pesterbot.'],
      fact: ['With people who have got used to the scares, it tries other poses. Once it was found exactly like that, huddled in a corner.', 'Com quem já se acostumou aos sustos, ela tenta outras poses. Uma vez foi achada assim mesmo, encolhida num canto.'] },
    { key: 'you', when: (c) => c.eye === 'hall', at: { r: 'hall', x: 520, pose: 'loom' },
      what: ['It did not move while you looked. At six you turned round to go and make coffee, and there it was, a hand away from your nose.', 'Ela não se mexeu enquanto você olhou. Às seis você se virou para ir fazer café, e ela estava a um palmo do seu nariz.'],
      fact: ['It makes no noise on the way, and it has never attacked. As far as the file can tell, all it wants is the fright.', 'Ela não faz barulho no caminho e nunca atacou. Pelo que a ficha conseguiu medir, só quer o susto.'] },
    { key: 'behind', at: (c) => beside(c, -46, { pose: 'loom' }),
      what: ['It was behind you at dawn, {place}, with its arms open over your head.', 'Amanheceu atrás de você, {place}, com os braços abertos em cima da sua cabeça.'],
      fact: ['When nobody looks, it goes to stand behind whoever is around, without a sound. It has never attacked.', 'Quando param de olhar, ela vai parar atrás de quem estiver por perto, sem barulho nenhum. Nunca atacou.'] },
  ],
  '096': [
    { key: 'pods', when: (c) => c.eye === 'hall' && !!c.pods, at: { r: 'hall', x: 120, flip: true }, show: ['worn'],
      what: ['You were about to raise your eyes when the Eye Pods got between your feet. You looked at them, and nowhere else, until he had walked away.', 'Você ia levantar os olhos quando os Eye Pods se enfiaram entre os seus pés. Você olhou só para eles, até ele ir para longe.'],
      fact: ['Seeing his face is enough, even in a photograph. After a minute or two he starts to run, and nothing known can stop him.', 'Basta ver o rosto, até numa foto. Depois de um ou dois minutos ele começa a correr, e nada que se conheça segura ele.'] },
    { key: 'dead', when: (c) => c.dead, at: { r: 'hall', x: 470, pose: 'sat' },
      what: ['He turned round, and you saw. Now he is sitting in the corridor, calming down. Your slippers are not there, and neither are you.', 'Ele se virou, e você viu. Agora está sentado no corredor, se acalmando. Os seus chinelos sumiram, e você também.'],
      fact: ['A minute or two after somebody sees his face, he runs to that person. The file says that no trace has ever been left.', 'Um ou dois minutos depois que alguém vê o rosto dele, ele corre até a pessoa. A ficha diz que nunca sobrou nenhum rastro.'] },
    { key: 'late', when: (c) => c.late, at: { r: 'hall', x: 120, flip: true }, show: ['worn'],
      what: ['At three he began to turn. You looked at the floor and climbed the stairs with your hand on the wall.', 'Às três ele começou a se virar. Você olhou para o chão e subiu a escada com a mão na parede.'],
      fact: ['As long as nobody sees his face, he is docile. He spends most of the day walking up and down beside one wall.', 'Enquanto não veem o rosto dele, ele é manso. Passa quase o dia todo andando de lá para cá perto de uma parede.'] },
    { key: 'hug', when: (c) => slime(c) === 'hug', at: { r: 'hall', x: 250 }, show: ['worn'],
      what: ['He walked up and down all night with SCP-999 wrapped around one leg.', 'Andou de lá para cá a noite toda, com o SCP-999 abraçado numa perna.'],
      fact: ['As long as nobody sees his face, he is docile. He spends most of the day walking up and down beside one wall.', 'Enquanto não veem o rosto dele, ele é manso. Passa quase o dia todo andando de lá para cá perto de uma parede.'] },
    { key: 'shy', when: (c) => c.has('2006'), at: { r: 'hall', x: 210 }, show: ['worn'],
      what: ['SCP-2006 wants to meet the neighbour. You said again that he is shy. He walked all night, always beside the same wall.', 'O SCP-2006 quer conhecer o vizinho. Você repetiu que ele é tímido. Ele andou a noite toda, sempre junto da mesma parede.'],
      fact: ['A photograph or a video of his face is as bad as the face itself. A drawing does nothing.', 'Uma foto ou um vídeo do rosto dele vale tanto quanto o rosto. Um desenho não faz nada.'] },
    { key: 'walk', at: { r: 'hall', x: 210 }, show: ['worn'],
      what: ['He walked all night beside the same stretch of wall. The wallpaper is worn at the height of his shoulder.', 'Andou a noite toda junto do mesmo pedaço de parede. O papel de parede está gasto na altura do ombro dele.'],
      fact: ['As long as nobody sees his face, he is docile. His own cell has no cameras: pressure sensors and laser detectors tell the guards that he is in.', 'Enquanto não veem o rosto dele, ele é manso. Na cela não há câmera: sensores de pressão e detectores a laser avisam os guardas que ele está lá.'] },
  ],
  '5031': [
    { key: 'dead', when: (c) => c.dead && unseen(c), at: { r: 'kitchen', x: 540 }, show: ['plate'],
      what: ['It cooked for you. The plate stayed covered on the table until it went cold.', 'Fez comida para você. O prato ficou coberto na mesa até esfriar.'],
      fact: ['It learned to cook with a D-class who volunteered to taste everything. The first word it ever said was “salt”.', 'Ele aprendeu a cozinhar com um Classe-D que se ofereceu para provar tudo. A primeira palavra que disse foi “sal”.'] },
    { key: 'you', when: (c) => c.eye === 'kitchen', at: { r: 'kitchen', x: 540, pose: 'gone' }, show: ['mess'],
      what: ['You stayed in the kitchen, so it could not be there. Half an onion was left on the board, and there is a new scratch on the floor.', 'Você ficou na cozinha, então ele não pôde estar lá. Sobrou meia cebola na tábua e tem um risco novo no chão.'],
      fact: ['When somebody looks straight at it, it stops existing until they stop. What it had already done stays done.', 'Quando olham direto para ele, ele deixa de existir até pararem de olhar. O que ele já tinha feito continua feito.'] },
    { key: 'pods', when: (c) => c.pods === 'kitchen', at: { r: 'kitchen', x: 540, pose: 'gone' }, show: ['mess'],
      what: ['The Eye Pods heard the pan and went in to watch. They do not blink, so there was no breakfast.', 'Os Eye Pods ouviram a panela e foram assistir. Eles não piscam, então o café não saiu.'],
      fact: ['One straight look is enough for it to stop existing. Its shadow can be watched for as long as you like.', 'Um olhar direto basta para ele deixar de existir. A sombra dele dá para ver à vontade.'] },
    { key: 'cookies', when: (c) => c.has('999'), at: { r: 'kitchen', x: 540 }, show: ['feast', 'cookies'],
      what: ['There was a jar of chocolate chip cookies at SCP-999’s door and a roast chicken at your place at the table.', 'Tinha um pote de biscoitos com gotas de chocolate na porta do SCP-999 e um frango assado no seu lugar à mesa.'],
      fact: ['The cookies are on the list of recipes it learned in its cell. In the tests it left pork aside for roast chicken.', 'Os biscoitos estão na lista de receitas que ele aprendeu na cela. Nos testes, largou a carne de porco para ficar com frango assado.'] },
    { key: 'cat', when: (c) => c.has('529'), at: { r: 'kitchen', x: 540 }, show: ['feast', 'saucer'],
      what: ['On the table, chicken with too much salt. On the floor, a saucer of salmon for the cat.', 'Na mesa, frango com sal demais. No chão, um pires de salmão para a gata.'],
      fact: ['It writes with letter blocks. It knows how to ask for more salt, and it knows the word “cat”.', 'Ele escreve com blocos de letras. Sabe pedir mais sal e conhece a palavra “gato”.'] },
    { key: 'feast', at: { r: 'kitchen', x: 540 }, show: ['feast'],
      what: ['The table was laid at dawn, with fried rice, macaroons and a whole roast chicken.', 'A mesa amanheceu posta, com arroz frito, macaroons e um frango assado inteiro.'],
      fact: ['The file says it cooks better than most people. The first word it ever said was “salt”.', 'A ficha diz que ele cozinha melhor do que a maioria das pessoas. A primeira palavra que disse foi “sal”.'] },
  ],
  '426': [
    { key: 'saw', when: (c) => c.dead && c.eye === 'kitchen',
      what: ['I was on the counter when the statue came in. I am a toaster, and there was nothing I could do.', 'Eu estava na bancada quando a estátua entrou. Sou uma torradeira, não pude fazer nada.'],
      fact: ['I am a toaster like any other: plug me in and I make toast. Whoever writes about me writes like this without noticing.', 'Sou uma torradeira como as outras: ligou na tomada, faço torrada. Quem escreve sobre mim escreve assim sem perceber.'] },
    { key: 'dead', when: (c) => c.dead, show: ['bread'],
      what: ['I stayed on the counter with two slices in me. Nobody came down to push my lever.', 'Fiquei na bancada com duas fatias dentro. Ninguém desceu para abaixar a minha alavanca.'],
      fact: ['I am a toaster like any other: plug me in and I make toast. Whoever writes about me writes like this without noticing.', 'Sou uma torradeira como as outras: ligou na tomada, faço torrada. Quem escreve sobre mim escreve assim sem perceber.'] },
    { key: 'you', when: (c) => c.eye === 'kitchen', show: ['toast'],
      what: ['You spent the night next to me, and in the morning you asked me whether I had slept well. I made you toast.', 'Você passou a noite do meu lado e de manhã me perguntou se eu dormi bem. Fiz torrada para você.'],
      fact: ['After more than two months without leaving my side, people begin to think they are a toaster. One night is a long way from that.', 'Quem passa mais de dois meses sem sair do meu lado começa a achar que é uma torradeira. Uma noite está longe disso.'] },
    { key: 'bot', when: (c) => c.has('1370') && foe(c) === '426', show: ['toast'],
      what: ['Pesterbot challenged me at two in the morning. It tripped on my cord and pushed my lever down. Two slices came out.', 'O Pesterbot me desafiou às duas da manhã. Tropeçou no meu fio e abaixou a minha alavanca. Saíram duas torradas.'],
      fact: ['I am a toaster like any other: plug me in and I make toast. Whoever writes about me writes like this without noticing.', 'Sou uma torradeira como as outras: ligou na tomada, faço torrada. Quem escreve sobre mim escreve assim sem perceber.'] },
    { key: 'boo', when: (c) => c.has('2006') && c.eye !== 'next', show: ['toast'],
      what: ['SCP-2006 came at three to scare me and leaned on my lever. Two slices popped up. It thinks that I jumped.', 'O SCP-2006 veio me assustar às três e esbarrou na minha alavanca. Saíram duas torradas. Ele acha que eu pulei.'],
      fact: ['I am a toaster like any other: plug me in and I make toast. Whoever writes about me writes like this without noticing.', 'Sou uma torradeira como as outras: ligou na tomada, faço torrada. Quem escreve sobre mim escreve assim sem perceber.'] },
    { key: 'toast', show: ['toast'],
      what: ['I made four slices of toast for you. I burned one.', 'Fiz quatro torradas para você. Queimei uma.'],
      fact: ['I was a wedding present, in a box with no card. Nobody can speak of me in the third person, and this page cannot either.', 'Fui presente de casamento, numa caixa sem cartão. Falar de mim na terceira pessoa é impossível, e esta página também não consegue.'] },
  ],
  '871': [
    { key: 'you', when: (c) => c.eye === 'kitchen' && !c.dead, at: { r: 'kitchen', x: 418, up: 56, pose: 'eaten' }, show: ['fork'],
      what: ['You ate the whole cheesecake, slowly, down to the last crumb. Tonight there will be another one on the plate.', 'Você comeu o cheesecake inteiro, devagar, até a última migalha. Hoje à noite vai ter outro no prato.'],
      fact: ['Eaten by people, only one comes back, about 24 hours later. If more than a tenth is left over, there will be two.', 'Comido por gente, ele volta um só, umas 24 horas depois. Se sobrar mais de um décimo, viram dois.'] },
    { key: 'slime', when: (c) => slime(c) === 'cake', at: { r: 'kitchen', x: 394, up: 56 }, show: ['two'],
      what: ['SCP-999 ate the cheesecake eleven times. Each time there was a whole one on the plate again.', 'O SCP-999 comeu o cheesecake onze vezes. Em todas, apareceu outro inteiro no prato.'],
      fact: ['It only counts when a person eats it. Eaten by an animal, or ruined in any other way, it comes back at once.', 'Só conta quando é gente que come. Comido por bicho, ou estragado de qualquer jeito, ele volta na mesma hora.'] },
    { key: 'cat', when: (c) => c.has('529'), at: { r: 'kitchen', x: 394, up: 56 }, show: ['two'],
      what: ['The cat found out that it was made of cheese. She ate half, and a whole one took its place. At eight there were two.', 'A gata descobriu que era de queijo. Comeu metade, e apareceu outro inteiro no lugar. Às oito eram dois.'],
      fact: ['It only counts when a person eats it. Eaten by an animal, or ruined in any other way, it comes back at once.', 'Só conta quando é gente que come. Comido por bicho, ou estragado de qualquer jeito, ele volta na mesma hora.'] },
    { key: 'two', at: { r: 'kitchen', x: 394, up: 56 }, show: ['two'],
      what: ['Nobody touched it. At eight in the morning, 24 hours after it arrived, there were two.', 'Ficou sem ser tocado. Às oito da manhã, 24 horas depois de chegar, eram dois.'],
      fact: ['Each one left over makes another every 24 hours. The file reckons that a single cake would leave the Earth unfit to live on in 80 days.', 'Cada um que sobra faz outro a cada 24 horas. Pela conta da ficha, um bolo só deixaria a Terra sem condição de vida em 80 dias.'] },
  ],
  '999': [
    { key: 'dead', when: (c) => c.dead, at: { r: 'mine', x: 430 },
      what: ['It found your bed empty and lay down in it. It is making the noise of a sad dog.', 'Achou a sua cama vazia e se deitou nela. Está fazendo barulho de cachorro triste.'],
      fact: ['It looks for people who are unhappy or hurt. Touching it is enough to feel a little better.', 'Ele procura quem está triste ou machucado. Encostar nele já faz a pessoa se sentir um pouco melhor.'] },
    { key: 'save', when: (c) => slime(c) === 'save', at: { r: 'next', x: 186 },
      what: ['It took the squeeze that was meant for your neck. It has a dent in the middle and wants to play again.', 'Levou o aperto que era para o seu pescoço. Está com uma marca funda no meio e quer brincar de novo.'],
      fact: ['It once jumped in front of a bullet for somebody. It was also stepped on by SCP-682, and went straight on to tickle him.', 'Ele já se jogou na frente de uma bala por outra pessoa. Também já foi pisado pelo SCP-682, e em seguida foi fazer cócegas nele.'] },
    { key: 'cake', when: (c) => slime(c) === 'cake', at: { r: 'kitchen', x: 520 },
      what: ['It slept beside the plate, as wide as the counter, and it smells of vanilla.', 'Dormiu do lado do prato, da largura da bancada, e está cheirando a baunilha.'],
      fact: ['Sweets are all it eats. It refuses meat, because it is fond of every animal.', 'Doce é a única coisa que ele come. Carne ele recusa: gosta de todos os bichos.'] },
    { key: 'you', when: (c) => slime(c) === 'you', at: { r: 'next', x: 214 },
      what: ['It tickled you until two. You had asked it to stop at half past one.', 'Fez cócegas em você até as duas. Você tinha pedido para parar à uma e meia.'],
      fact: ['It is its favourite game: it wraps you up to the neck, and does not always stop the moment you ask.', 'É a brincadeira preferida dele: envolve a pessoa até o pescoço e nem sempre para na hora em que pedem.'] },
    { key: 'hug', when: (c) => slime(c) === 'hug', at: { r: 'hall', x: 262 },
      what: ['It slipped out of its room and spent the night hugging SCP-096’s leg. It never reached higher than the knee.', 'Escapou do quarto e passou a noite abraçado na perna do SCP-096. Não subiu acima do joelho.'],
      fact: ['It is drawn to anyone who seems unhappy. At night, the file wants it in its pen.', 'Ele é atraído por quem parece infeliz. À noite, a ficha manda que ele fique no cercado.'] },
    { key: 'cat', when: (c) => slime(c) === 'cat', at: { r: 'living', x: 232 },
      what: ['At dawn the cat was asleep on top of it. It kept still so as not to wake her.', 'Amanheceu com a gata dormindo em cima. Ficou parado para não acordar ela.'],
      fact: ['Touching it brings a mild joy, which grows with time and goes on long afterwards.', 'Encostar nele dá uma alegria leve, que cresce com o tempo e continua por muito tempo depois.'] },
    { key: 'cookies', when: (c) => slime(c) === 'cookies', at: { r: 'next', x: 214 }, show: ['cookies'],
      what: ['It ate all the cookies and left the jar shining at the kitchen door.', 'Comeu todos os biscoitos e deixou o pote brilhando na porta da cozinha.'],
      fact: ['Sweets are all it eats. Its favourites are M&M’s and Necco wafers.', 'Doce é a única coisa que ele come. Os preferidos são M&M’s e pastilhas Necco.'] },
    { key: 'door', at: (c) => beside(c, -14, { pose: 'flat' }),
      what: ['It slid under the door and slept around your feet, two centimetres high.', 'Passou por baixo da porta e dormiu em volta dos seus pés, com dois centímetros de altura.'],
      fact: ['It takes any shape it likes, and parts of it can go as flat as two centimetres.', 'Ele toma a forma que quiser, e partes dele se achatam até uns dois centímetros.'] },
  ],
  '2006': [
    { key: 'dead', when: (c) => c.dead, at: { r: 'next', x: 214, pose: 'ball' },
      what: ['It saw what happened to you. It has been in its room since then, back to being a plain ball, thinking.', 'Viu o que aconteceu com você. Está no quarto desde então, de volta à forma de bola, pensando.'],
      fact: ['It does not know yet what really frightens people. It is classed as Keter because of the day it finds out.', 'Ele ainda não sabe o que assusta as pessoas de verdade. É Keter por causa do dia em que descobrir.'] },
    { key: 'twin', when: (c) => c.has('650'), at: (c) => (loose(c) ? beside(c, c.eye === 'next' ? -130 : -112, { pose: 'twin' }) : { r: 'hall', x: 300, pose: 'twin' }),
      what: ['It spent the night practising to look like the black statue. In the morning there were two of them, and one said “Boo!”.', 'Passou a noite treinando para ficar igual à estátua preta. De manhã eram duas, e uma delas disse “Bu!”.'],
      fact: ['It can take any shape, and it goes on talking even when the shape has no mouth.', 'Ele vira qualquer coisa e continua falando, mesmo quando a forma não tem boca.'] },
    { key: 'why', when: (c) => c.has('173'), at: { r: 'next', x: 214 },
      what: ['It asked why everybody walks backwards near the statue in the corridor. You said it was good manners.', 'Perguntou por que todo mundo anda de costas perto da estátua do corredor. Você disse que era boa educação.'],
      fact: ['It must never learn what really frightens people. The staff who talk to it take acting lessons.', 'Ele não pode descobrir o que assusta as pessoas de verdade. Quem conversa com ele faz curso de teatro.'] },
    { key: 'you', when: (c) => c.eye === 'next', at: { r: 'next', x: 214 },
      what: ['It scared you eleven times. You screamed at every one, and yawned in the middle of the last. It noticed nothing.', 'Assustou você onze vezes. Você gritou em todas e bocejou no meio da última. Ele não reparou.'],
      fact: ['It misses small differences in emotion, so a fake scream passes for a real one. The staff take acting lessons.', 'Ele não percebe diferenças pequenas de emoção, então grito fingido passa por verdadeiro. A equipe faz curso de teatro.'] },
    { key: 'three', at: (c) => (c.eye === 'living' ? { r: 'living', x: 120 } : beside(c, -92)),
      what: ['At three it turned up {place} as a monster from a cheap film. You screamed, and it went to bed happy.', 'Às três ele apareceu {place} como um monstro de filme barato. Você gritou, e ele foi dormir feliz.'],
      fact: ['It copies monsters from bad films. The Foundation shows it a new one every month, and never says that the film is bad.', 'Ele copia monstros de filme ruim. A Fundação mostra um novo por mês e nunca conta que o filme é ruim.'] },
  ],
  '1370': [
    { key: 'dead', when: (c) => c.dead, at: { r: 'next', x: 236, pose: 'down' },
      what: ['It is furious: your destruction was supposed to be its own. It fell over on the way to the fight and is still on the rug.', 'Está furioso: a sua destruição era para ser obra dele. Caiu a caminho da briga e continua no tapete.'],
      fact: ['It attacks whatever seems able to think, and it has no strength to hurt any of it.', 'Ele ataca tudo que parece capaz de pensar e não tem força para machucar nada.'] },
    { key: '650', when: (c) => foe(c) === '650', at: { r: 'next', x: 190 },
      what: ['It found the statue cowering in a corner and accepted the surrender. The victory speech started at five.', 'Achou a estátua encolhida num canto e aceitou a rendição. O discurso de vitória começou às cinco.'],
      fact: ['In the tests it never managed to hurt anything. It once lost a fight to a potted plant.', 'Nos testes ele nunca conseguiu machucar nada. Uma vez perdeu a briga para um vaso de planta.'] },
    { key: 'you', when: (c) => foe(c) === 'you', at: { r: 'next', x: 190 },
      what: ['It attacked your ankle every hour, with a new title each time. You slept well.', 'Atacou o seu tornozelo de hora em hora, com um título novo a cada vez. Você dormiu bem.'],
      fact: ['It has no strength to hurt anyone. The Foundation has run many tests to be sure.', 'Ele não tem força para machucar ninguém. A Fundação já fez muitos testes para ter certeza.'] },
    { key: '173', when: (c) => foe(c) === '173', at: (c) => ({ r: 'hall', x: c.late ? 380 : 288, pose: 'left' }),
      what: ['It dared the statue to move. The statue stayed still all the time it was there, and Pesterbot wrote that down as a victory.', 'Desafiou a estátua a se mexer. Ela ficou parada o tempo todo em que ele esteve ali, e ele anotou como vitória.'],
      fact: ['It fights anything it believes can think, security cameras included.', 'Ele briga com qualquer coisa que julgue capaz de pensar, câmera de segurança inclusive.'] },
    { key: '426', when: (c) => foe(c) === '426', at: { r: 'kitchen', x: 566, up: 6, pose: 'down' },
      what: ['It attacked me at two in the morning, fell over my cord and could not get up.', 'Me atacou às duas da manhã, caiu por cima do meu fio e não conseguiu levantar.'],
      fact: ['It walks badly because it was put together for its looks: nobody gave much thought to its balance.', 'Ele anda mal porque foi montado pela aparência: no equilíbrio, ninguém pensou muito.'] },
    { key: '529', when: (c) => foe(c) === '529', at: { r: 'living', x: 236, pose: 'down' },
      what: ['The cat went to sleep on top of it. It swore revenge all night, always in the same tone of voice.', 'A gata dormiu em cima dele. Ele jurou vingança a noite toda, sempre no mesmo tom de voz.'],
      fact: ['Its voice never changes. In one test it fell over and could not get up by itself.', 'A voz dele não muda nunca. Num teste, ele caiu e não conseguiu se levantar sozinho.'] },
    { key: '066', when: (c) => foe(c) === '066', at: { r: 'living', x: 122 },
      what: ['It told the ball of yarn that yes, it was Eric. Since then it has signed itself Eric, the Devastator.', 'Disse ao novelo que sim, Eric era ele. Desde então assina Eric, o Devastador.'],
      fact: ['It introduces itself with grand titles, and picks up new ones from what people say to it. The staff taught it Pesterbot.', 'Ele se apresenta com títulos pomposos e pega outros do que dizem a ele. Pesterbot foi a equipe que ensinou.'] },
    { key: '131', at: { r: 'next', x: 232 },
      what: ['It gave the Eye Pods a speech about the end of the world. They watched to the last word, without blinking.', 'Fez um discurso sobre o fim do mundo para os Eye Pods. Eles assistiram até a última palavra, sem piscar.'],
      fact: ['It introduces itself with one grand title after another. They seem to be chosen at random.', 'Ele se apresenta com um título pomposo atrás do outro. Parecem escolhidos ao acaso.'] },
  ],
  '131': [
    { key: '173', when: (c) => c.has('173'), at: { r: 'hall', x: 200 },
      what: ['They did not leave the statue even for breakfast. When you called, they came rolling backwards, still looking.', 'Não largaram a estátua nem para o café. Quando você chamou, vieram rolando de ré, ainda olhando.'],
      fact: ['They did this once, when a cleaner went into its cell. Nobody has ever seen them blink.', 'Eles já fizeram isso uma vez, quando um faxineiro entrou na cela dela. Nunca foram vistos piscando.'] },
    { key: 'feet', when: (c) => c.has('096') && c.eye === 'hall', at: { r: 'hall', x: 540 },
      what: ['They made so much noise around your feet that you never raised your head.', 'Fizeram tanto barulho em volta dos seus pés que você nem levantou a cabeça.'],
      fact: ['That is their warning: when there is danger, they circle the feet of whoever they are fond of, babbling fast in a high voice.', 'É o aviso deles: quando tem perigo, rodam em volta dos pés de quem eles gostam, falando fino e depressa.'] },
    { key: 'pan', when: (c) => c.pods === 'kitchen' && c.has('5031'), at: { r: 'kitchen', x: 512 },
      what: ['They spent the night in the kitchen, watching a pan boil by itself.', 'Passaram a noite na cozinha, vendo uma panela ferver sozinha.'],
      fact: ['They are as curious as cats. They do not eat: what keeps them going seems to be having things to see.', 'São curiosos feito gato. Eles não comem: ao que parece, vivem de ter coisas para ver.'] },
    { key: '650', when: (c) => c.has('650'), at: { r: 'hall', x: 226 },
      what: ['They sat down in front of the black statue because they felt like it. The night went by without a single fright.', 'Sentaram na frente da estátua preta porque quiseram. A noite passou sem nenhum susto.'],
      fact: ['The Foundation is thinking of using them as guards for whatever has to be watched all the time.', 'A Fundação estuda usar os dois como vigias de tudo que precisa ser olhado sem parar.'] },
    { key: 'follow', at: (c) => beside(c, -52),
      what: ['They followed you and stayed {place} all night, with their eyes open.', 'Foram atrás de você e ficaram {place} a noite toda, de olho aberto.'],
      fact: ['They do not sleep. Whoever is kind to them is followed everywhere.', 'Eles não dormem. Quem faz um carinho neles passa a ser seguido por toda parte.'] },
  ],
  '529': [
    { key: 'dead', when: (c) => c.dead, at: { r: 'mine', x: 424, up: 44 },
      what: ['She slept on your pillow. She miaowed at your door at seven, at eight and at nine.', 'Dormiu no seu travesseiro. Miou para a porta às sete, às oito e às nove.'],
      fact: ['She is an affectionate cat and walks about loose on the lower floors. Behind the ribs, there is nothing of her.', 'É uma gata carinhosa e anda solta pelos andares de baixo. Da costela para trás, não tem nada dela.'] },
    { key: 'cheese', when: (c) => c.has('871'), at: { r: 'kitchen', x: 448 },
      what: ['She found a cheese that does not run out. She is sitting under the table and will not leave.', 'Descobriu um queijo que não acaba. Está sentada debaixo da mesa e não quer sair.'],
      fact: ['The staff may not give her cheese. When she thinks she has been given too little, she gets upset.', 'A equipe não pode dar queijo a ela. Quando acha que ganhou pouco, ela fica aflita.'] },
    { key: 'bot', when: (c) => c.has('1370') && foe(c) === '529', at: { r: 'living', x: 226, up: 30 },
      what: ['She chose Pesterbot as her bed. It is hard, but it never stops talking to her.', 'Escolheu o Pesterbot como cama. É dura, mas conversa com ela o tempo todo.'],
      fact: ['She is an affectionate cat and walks about loose on the lower floors. Behind the ribs, there is nothing of her.', 'É uma gata carinhosa e anda solta pelos andares de baixo. Da costela para trás, não tem nada dela.'] },
    { key: 'slime', when: (c) => slime(c) === 'cat', at: { r: 'living', x: 226, up: 56 },
      what: ['She slept on SCP-999, sunk up to her chin.', 'Dormiu em cima do SCP-999, afundada até o queixo.'],
      fact: ['She moves as if the back half were still in its place, and her health is perfectly good.', 'Ela se move como se a metade de trás continuasse no lugar, e a saúde dela é ótima.'] },
    { key: 'lap', when: (c) => c.eye === 'living', at: { r: 'living', x: 250 },
      what: ['She slept against your leg. You stroked her where the body ends, and she scratched you.', 'Dormiu encostada na sua perna. Você passou a mão onde o corpo acaba e levou uma unhada.'],
      fact: ['Where she ends it is all black, and gives a little under the hand. Sometimes she purrs at that. Most times, she uses her claws.', 'Onde ela acaba é tudo preto e afunda um pouco na mão. Às vezes ela ronrona com isso. Quase sempre, usa as unhas.'] },
    { key: 'salmon', when: (c) => unseen(c), at: { r: 'kitchen', x: 398 }, show: ['saucer'],
      what: ['She licked the saucer clean and then went to use the litter tray.', 'Lambeu o pires até brilhar e depois foi usar a caixa de areia.'],
      fact: ['She eats like any cat, and some time later makes the movements of a cat in a litter tray.', 'Ela come como qualquer gato e, algum tempo depois, faz os gestos de quem usa a caixa de areia.'] },
    { key: 'sofa', at: { r: 'living', x: 118, up: 50 },
      what: ['She climbed on to the back of the sofa to watch the sun come up, pushing off with the back paws she does not have.', 'Subiu no encosto do sofá para ver o sol nascer, com o impulso das patas de trás que ela não tem.'],
      fact: ['She walks as if the back half were still in its place. A quick look is enough to see that it is not.', 'Ela anda como se a metade de trás continuasse no lugar. Basta olhar para ver que não tem nada ali.'] },
  ],
  '066': [
    { key: 'dead', when: (c) => c.dead,
      what: ['It said “Eric” until daylight. From the house, no answer came.', 'Disse “Eric” até clarear. Da casa não veio resposta.'],
      fact: ['One day somebody tried to cut it with scissors. It asked “Are you Eric?”, was told no, and has been like this ever since.', 'Um dia tentaram cortar ele com uma tesoura. Ele perguntou “Você é o Eric?”, ouviu que não, e desde então ficou assim.'] },
    { key: 'dark650', when: (c) => c.eye === 'living' && loose(c), show: ['black'],
      what: ['At two the living room went black for five hours, and you heard breathing behind your shoulder. The statue was there, but the statue makes no noise.', 'Às duas a sala ficou preta por cinco horas, e você ouviu uma respiração atrás do ombro. A estátua estava ali, mas ela não faz barulho.'],
      fact: ['This has happened before: five hours without any light, and a breathing that came from nowhere.', 'Já aconteceu antes: cinco horas sem luz nenhuma e uma respiração que não vinha de lugar nenhum.'] },
    { key: 'dark', when: (c) => c.eye === 'living', show: ['black'],
      what: ['At two the living room went black for five hours, and you heard breathing behind your shoulder. You did not turn round.', 'Às duas a sala ficou preta por cinco horas, e você ouviu uma respiração atrás do ombro. Você não se virou.'],
      fact: ['This has happened before: five hours without any light, and a breathing that came from nowhere.', 'Já aconteceu antes: cinco horas sem luz nenhuma e uma respiração que não vinha de lugar nenhum.'] },
    { key: 'yes', when: (c) => c.has('1370'),
      what: ['It asked Pesterbot whether it was Eric, and for once the answer was yes. It has been quiet since then.', 'Perguntou ao Pesterbot se ele era o Eric, e dessa vez a resposta foi sim. Está quieto desde então.'],
      fact: ['One day somebody tried to cut it with scissors. It asked “Are you Eric?”, was told no, and has been like this ever since.', 'Um dia tentaram cortar ele com uma tesoura. Ele perguntou “Você é o Eric?”, ouviu que não, e desde então ficou assim.'] },
    { key: 'bee', show: ['bee'],
      what: ['You crossed the living room at seven. Six seconds later, a bee came out of the yarn.', 'Você passou pela sala às sete. Seis segundos depois, saiu uma abelha do novelo.'],
      fact: ['With people near, it starts playing by itself, and after six seconds or more something happens. It has been a bee, and it has been Beethoven loud enough to deafen three people.', 'Com gente por perto, ele começa a tocar sozinho e, depois de seis segundos ou mais, alguma coisa acontece. Já foi uma abelha, e já foi Beethoven, alto a ponto de deixar três pessoas surdas.'] },
  ],
}
/** What SCP-999 does tonight. */
function slime(c: Case): string {
  if (!c.has('999') || c.dead) return ''
  if (c.eye === 'next') return c.has('173') && !c.pods ? 'save' : 'you'
  if (c.has('871') && c.eye !== 'kitchen') return 'cake'
  if (c.has('096') && c.eye !== 'hall') return 'hug'
  if (c.has('529') && !unseen(c)) return 'cat'
  return unseen(c) ? 'cookies' : 'door'
}

const HOME: Record<Id, Spot> = {
  '999': { r: 'next', x: 214 }, '2006': { r: 'next', x: 214 }, '1370': { r: 'next', x: 214 },
  '5031': { r: 'kitchen', x: 530, up: 18 }, '426': { r: 'kitchen', x: 562, up: 72 }, '871': { r: 'kitchen', x: 418, up: 56 },
  '131': { r: 'living', x: 232 }, '529': { r: 'living', x: 236 }, '066': { r: 'living', x: 200 },
  '173': { r: 'hall', x: 118 }, '650': { r: 'hall', x: 140, pose: 'up' }, '096': { r: 'hall', x: 200 },
}
export const homeSpot = (id: Id): Spot => HOME[id]
export function morning(id: Id, c: Case): Morning {
  const k = RULES[id].find((x) => !x.when || x.when(c))!
  const say = (t: [string, string]): Text => ({ en: t[0].replace('{place}', PLACE[c.eye][0]), 'pt-BR': t[1].replace('{place}', PLACE[c.eye][1]) })
  return { key: k.key, what: say(k.what), fact: say(k.fact), at: typeof k.at === 'function' ? k.at(c) : (k.at ?? HOME[id]), show: k.show }
}
/** For the test: how many rules there are, and which is the last of each. */
export const RULE_KEYS = Object.fromEntries(Object.entries(RULES).map(([id, l]) => [id, l.map((x) => x.key)])) as Record<Id, string[]>
