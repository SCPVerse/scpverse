// "Bees" (Bees, by Akumeoy, SCP Wiki, CC BY-SA 3.0), told again in our own words and much shorter. What follows the tale:
// the cover blacked out except for a bee, the pencil, the dates that break, the notes that politely disagree, the nine
// leaves cut with scissors, the thirty missing, and a file that is handed over in a modified form when the diary is bees.
// Ours: covering every leaf like the cover, and who the bee is.
import { tr } from '../../ui/room'

export const T = {
  title: tr('Bees', 'Abelhas'),
  stage: tr('A leaf covered in black marker, with one opening in the shape of a bee. Arrow keys move the opening. Enter lets the bee walk to what has not been read yet.', 'Uma folha coberta de caneta preta, com uma abertura em forma de abelha. As setas movem a abertura. Enter deixa a abelha andar até o que falta ler.'),
  walk: tr('Let the bee walk', 'Deixar a abelha andar'),
  turn: tr('Turn the leaf', 'Virar a folha'),
  open: tr('Open the diary', 'Abrir o diário'),
  shut: tr('Close the diary', 'Fechar o diário'),
  back: tr('Return the diary', 'Devolver o diário'),
  slip: tr('Diary recovered from a person now in the care of the Foundation. The cover had been filled in with black marker, except for one bee.', 'Diário recuperado de uma pessoa que hoje está aos cuidados da Fundação. A capa tinha sido coberta de caneta preta, menos uma abelha.'),
  slip2: tr('Today the diary is bees, so you get the modified version: every leaf has been covered the way he covered the cover. Please read all of it.', 'Hoje o diário é abelhas. Por isso você recebe a versão modificada: cada folha foi coberta do jeito que ele cobriu a capa. Leia até o fim.'),
  again: tr('Modified version, back in the drawer since your last reading. The bee on the cover is not where it used to be.', 'Versão modificada, de volta à gaveta desde a sua última leitura. A abelha da capa não está mais onde ficava.'),
  again2: tr('It is where you stopped.', 'Está onde você parou.'),
  end: tr('He has no memory of ever keeping a diary. The handwriting is his, and so are the things nobody else could have known.', 'Ele não se lembra de ter escrito diário nenhum. A letra é dele, e também as coisas que só ele podia saber.'),
  end2: tr('Only the last sentence is from today.', 'Só a última frase é de hoje.'),
  end3: tr('The leaves after it are blank.', 'As folhas depois dela estão em branco.'),
  credit: tr('Retelling of “Bees”, a tale by {a} on the SCP Wiki, under {l}. The covered leaves, the walking opening, four of the questions, every drawing but the superintendent and the way it closes are SCPVerse creations.', 'Reconto de “Bees”, conto de {a} na SCP Wiki, sob {l}. As folhas cobertas, a abertura que anda, quatro das perguntas, todos os desenhos menos o do zelador e o jeito de fechar são criação do SCPVerse.'),
  from: tr('Retelling of “Bees”, by {a}. SCP Wiki, {l}.', 'Reconto de “Bees”, de {a}. SCP Wiki, {l}.'),
  up: tr('The corner of the leaf has come loose.', 'O canto da folha se soltou.'),
}
export const HERE = [
  tr('Move the bee over the black leaf and read what shows through it. When a corner comes loose, turn the leaf.', 'Leve a abelha pela folha preta e leia o que aparece dentro dela. Quando um canto se soltar, vire a folha.'),
  tr('With the keyboard: arrows move it, Enter lets it walk by itself to what is still unread.', 'No teclado: as setas movem, Enter deixa ela andar sozinha até o que falta ler.'),
]

/** What is said aloud when something on the leaf changes without words. */
export const SEE = {
  boxes: tr('Drawing: a pile of boxes up to the ceiling, and a small man under it.', 'Desenho: caixas empilhadas até o teto, e um homenzinho embaixo.'),
  arm: tr('Drawing: an arm. Wherever the bee stops, a sting appears. There are five.', 'Desenho: um braço. Onde a abelha para, aparece uma picada. São cinco.'),
  sup: tr('Drawing: the superintendent, very round, in a bee costume, eating a sandwich. The buzzing comes from here.', 'Desenho: o zelador, bem redondo, vestido de abelha, comendo um sanduíche. O zumbido vem daqui.'),
  snow: tr('Drawing: a window. The snow outside has wings.', 'Desenho: uma janela. A neve lá fora tem asas.'),
  more: tr('Another opening comes loose and follows yours.', 'Outra abertura se solta e segue a sua.'),
  phone: tr('Drawing: a telephone.', 'Desenho: um telefone.'),
  phone2: tr('The telephone again. It is made of bees now.', 'O telefone outra vez. Agora ele é feito de abelhas.'),
  tv: tr('Drawing: a television.', 'Desenho: uma televisão.'),
  tv2: tr('The television again. It is made of bees now.', 'A televisão outra vez. Agora ela é feita de abelhas.'),
  her: tr('Drawing: a woman, drawn with bees where the lines should be.', 'Desenho: uma mulher, com abelhas no lugar das linhas.'),
  mirror: tr('Drawing: an empty mirror. The small openings gather inside it and take the shape of a man.', 'Desenho: um espelho vazio. As aberturas pequenas se juntam nele e formam um homem.'),
  body: tr('Drawing: a man lying on a stretcher. A dark spot runs away from the opening.', 'Desenho: um homem deitado numa maca. Uma mancha escura foge da abertura.'),
  mole: tr('The opening stops, and the spot walks into it. It has wings.', 'A abertura para, e a mancha entra nela andando. Tem asas.'),
  blank: tr('The leaf is not covered. There is no opening: there is a bee, and it leaves a line of pencil where it walks.', 'A folha não está coberta. Não há abertura: há uma abelha, e ela deixa um risco de lápis por onde anda.'),
  paint: tr('The cover, clean. A black marker fills it in, going around the bee.', 'A capa, limpa. Uma caneta preta vai cobrindo tudo em volta da abelha.'),
  left: tr('The bee leaves. The place where it stood is the only part of the cover without ink.', 'A abelha vai embora. O lugar onde ela estava é a única parte da capa sem tinta.'),
}
export const CAP = {
  buzz: tr('faint buzzing', 'zumbido baixinho'), swarm: tr('one more bee', 'mais uma abelha'), pencil: tr('pencil writing', 'lápis escrevendo'),
  door: tr('a door being locked', 'uma porta sendo trancada'), still: tr('the buzzing stops', 'o zumbido para'), marker: tr('marker on cardboard', 'caneta no papelão'), off: tr('one bee, leaving', 'uma abelha indo embora'),
}

/** The leaves. x, y and width for a tall leaf (360 by 560) and for a wide one (900 by 600). */
export type Box = [number, number, number]
export interface Say { id: string; t: { en: string; 'pt-BR': string }; tall: Box; wide: Box; size?: number; rot?: number; note?: boolean; late?: boolean; free?: boolean; scratch?: boolean }
const s = (id: string, en: string, pt: string, tall: Box, wide: Box, o: Partial<Say> = {}): Say => ({ id, t: tr(en, pt), tall, wide, ...o })

export const LEAVES: Record<string, Say[]> = {
  cover: [s('name', 'My ~~diary~~ notebook', 'Meu ~~diário~~ caderno', [92, 470, 230], [350, 470, 420], { size: 1.15 })],
  m17: [
    s('d', 'March 17', '17 de março', [26, 56, 300], [70, 84, 400], { size: 1.2 }),
    s('a', 'Bought myself a fancy notebook. ~~No idea why.~~ Fine, it was the girl at the register. Thirty dollars.', 'Comprei um caderno chique. ~~Nem sei por quê.~~ Tá, foi pela moça do caixa. Trinta dólares.', [26, 98, 312], [70, 136, 400]),
    s('b', "My uncle's things finally came. Hardly any money. Boxes up to the ceiling.", 'Chegou a herança do meu tio. Dinheiro, quase nada. Caixa, até o teto.', [26, 464, 312], [70, 440, 400]),
    s('r', 'Somebody has walked on this page. Look at the little feet.', 'Alguém andou por cima desta folha. Olha as patinhas.', [26, 244, 150], [70, 296, 330], { free: true, late: true }),
  ],
  m20: [
    s('a', "March 20. Opened one of my uncle's boxes and my arm started to burn.", '20 de março. Abri uma caixa do tio e o braço começou a arder.', [26, 50, 312], [64, 76, 380]),
    s('b', 'Five little holes. Emptied the box: only old junk. Bought bug spray.', 'Cinco furinhos. Esvaziei a caixa: só velharia. Comprei inseticida.', [26, 262, 312], [64, 380, 380], { late: true }),
    s('c', 'March 21. What is that buzzing?', '21 de março. Que zumbido é esse?', [26, 372, 170], [520, 76, 330]),
    s('e', "The super says he can't hear it. He just hates stairs.", 'O zelador diz que não ouve. Ele só odeia escada.', [26, 456, 160], [520, 470, 330], { late: true }),
  ],
  m22: [
    s('a', "March 22. On the news: the bees are disappearing, and the fruit goes with them. I can't get it out of my head. I must {bee} tired.", '22 de março. Deu no jornal: as abelhas estão sumindo, e as frutas vão junto. Não sai da minha cabeça. Talve{zzz} seja cansaço.', [26, 50, 312], [64, 76, 390]),
    s('b', 'The buzzing is louder than {bee}fore. The exterminator heard nothing.', 'O zumbido cresceu outra ve{zzz}. O dedetizador não ouviu nada.', [26, 212, 312], [64, 262, 390]),
    s('c', 'March 23. A blizzard, yellow and black. The power went out {bee}fore dinner.', '23 de março. Uma nevasca amarela e preta. Acabou a lu{zzz} antes do jantar.', [26, 306, 312], [64, 400, 390]),
    s('n', 'Note: no unusual snow was recorded on that date.', 'Nota: não há registro de neve incomum nesse dia.', [30, 512, 300], [540, 480, 330], { note: true, late: true }),
  ],
  ifs: [
    s('q1', 'What if bees could get out of a question?', 'E se as abelhas conseguissem sair de uma pergunta?', [40, 88, 290], [250, 104, 460], { size: 1.1, rot: -0.03 }),
    s('q2', 'What if silence is all of them holding their breath?', 'E se o silêncio for todas elas prendendo a respiração?', [30, 168, 220], [70, 210, 300], { rot: 0.07 }),
    s('q3', 'What if one of them fits in the keyhole?', 'E se uma delas couber na fechadura?', [176, 256, 166], [520, 216, 320], { rot: -0.09 }),
    s('q4', "What if it's catching?", 'E se isso pega?', [36, 290, 130], [120, 372, 240], { size: 1.15, rot: -0.12 }),
    s('q5', 'What if you catch it by reading?', 'E se pega de ler?', [60, 360, 250], [440, 350, 380], { rot: 0.03 }),
    s('q6', 'What if they are already inside this sen', 'E se elas já estiverem dentro desta fra', [30, 438, 300], [90, 486, 470], { rot: -0.03 }),
    s('k', 'Locked the door.', 'Tranquei a porta.', [110, 512, 230], [560, 540, 300], { late: true, size: 1.15 }),
    s('n', 'Nine leaves before this one were cut out with scissors.', 'Nove folhas antes desta foram cortadas com tesoura.', [30, 14, 310], [40, 20, 380], { note: true, free: true }),
  ],
  m32: [
    s('d', 'March 32?', '32 de março?', [26, 50, 300], [64, 76, 360], { size: 1.2 }),
    s('a', 'She called. Thursday at eight. Thursday was two hours ago.', 'Ela ligou. Quinta, às oito. Quinta foi há duas horas.', [172, 96, 170], [64, 124, 330]),
    s('p', 'Looked at the phone again. It had been bees all along.', 'Olhei de novo o telefone. Era abelhas o tempo todo.', [172, 212, 172], [64, 440, 330], { late: true }),
    s('v', "There's a good movie on.", 'Está passando um filme bom.', [26, 318, 140], [520, 76, 330]),
    s('w', 'The TV too.', 'A TV também.', [26, 392, 140], [520, 390, 200], { late: true }),
    s('n', 'Note: there was no TV in the apartment, only the remote control.', 'Nota: não havia TV no apartamento, só o controle.', [30, 436, 310], [520, 416, 330], { note: true, late: true }),
    s('x', 'I would write more, but the paper is bees.', 'Eu escreveria mais, mas o papel é abelhas.', [26, 510, 312], [430, 530, 420], { late: true }),
  ],
  her: [
    s('n', 'This leaf arrived stuck to the next one. It has been cleaned.', 'Esta folha chegou grudada na seguinte. Foi limpa.', [30, 18, 310], [40, 26, 400], { note: true, free: true }),
    s('a', "She came to see me. She did not care for the bees and said so, loudly. That's over. Now she is some too.", 'Ela veio me ver. Não gostou das abelhas e disse isso bem alto. Já passou. Agora ela também é.', [26, 90, 312], [64, 110, 360]),
    s('b', 'And me? Maybe I already am. Would a bee know?', 'E eu? Vai ver já sou. Será que abelha sabe?', [26, 490, 312], [64, 480, 360], { late: true }),
  ],
  again: [
    s('d', 'March 17. Again.', '17 de março. De novo.', [26, 48, 312], [64, 76, 400], { size: 1.15 }),
    s('a', 'The snow is gone. Drove to the hospital to show them a mole. The bees came along and fiddled with the brakes.', 'A neve sumiu. Fui ao hospital mostrar uma pinta. As abelhas foram junto e mexeram no freio.', [26, 84, 312], [64, 122, 380]),
    s('b', 'The doctors looked everywhere and found nothing.', 'Os médicos olharam tudo e não acharam nada.', [26, 372, 312], [64, 330, 380], { late: true }),
    s('c', 'So the bees ate one of them. The rest grew calm and let me go home.', 'Aí as abelhas comeram um deles. Os outros ficaram calmos e me deram alta.', [26, 434, 312], [64, 400, 380], { late: true }),
    s('z', 'No. Enough.', 'Não. Chega.', [120, 528, 220], [540, 520, 300], { late: true, size: 1.5, scratch: true }),
  ],
  blank: [s('n', 'Thirty leaves are missing here.', 'Aqui faltam trinta folhas.', [30, 16, 310], [40, 24, 330], { note: true, free: true })],
  close: [s('name', 'My ~~diary~~ notebook', 'Meu ~~diário~~ caderno', [92, 470, 230], [350, 470, 420], { size: 1.15 })],
}
export const ORDER = ['cover', 'm17', 'm20', 'm22', 'ifs', 'm32', 'her', 'again', 'blank', 'close'] as const
export type LeafId = (typeof ORDER)[number]
/** What the visitor's own walk writes. */
export const LAST = tr('the bees are me', 'as abelhas sou eu')
export const LAST2 = tr('still me', 'ainda sou eu')
