// SCP-2950: everything that is said and written in the room. All of it is ours; the facts under it are the file's.
import type { Lang } from '../../i18n'
import type { Text } from '../../ui/scp-page'
import type { Form } from './scp2950-forms'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
/** Seven people on their first day, left to right: 0 to 3 in the back row, 4 to 6 in the front one. */
export interface Said { who: number; t: Text }
const s = (who: number, en: string, pt: string): Said => ({ who, t: x(en, pt) })
export const SAID = {
  // the chair
  what: s(3, 'What is that?', 'O que é aquilo?'),
  a1: s(5, 'A chair.', 'Uma cadeira.'),
  a2: s(1, 'It is a chair.', 'É uma cadeira.'),
  a3: s(6, 'I wrote down: chair.', 'Anotei: cadeira.'),
  why: s(2, 'And why does the Foundation keep it?', 'E por que a Fundação guarda isso?'),
  b1: s(0, 'Is that all?', 'Só isso?'),
  b2: s(4, 'My mother has one just like it.', 'Minha mãe tem uma igual.'),
  c1: s(2, 'Could you move the lamp to one side? I cannot see it well.', 'Dá para levar a lâmpada mais para o lado? Não estou vendo direito.'),
  k1: s(5, 'Yes. A chair.', 'Sim. Uma cadeira.'),
  k2: s(1, 'We got it.', 'A gente já entendeu.'),
  k3: s(6, 'I have written chair three times.', 'Já escrevi cadeira três vezes.'),
  // a dog
  d0: s(3, 'Look at the shadow.', 'Olha a sombra.'),
  d1: s(3, 'It does look like one.', 'Parece mesmo.'),
  d2: s(1, 'It has a tail and everything.', 'Tem rabo e tudo.'),
  d3: s(5, 'It is a dog.', 'É um cachorro.'),
  d4: s(6, 'I wrote down: dog.', 'Anotei: cachorro.'),
  d5: s(2, 'He is so quiet.', 'Que bonzinho.'),
  // a ladder
  l0: s(4, 'Funny shadow, that.', 'Engraçada, essa sombra.'),
  l1: s(4, 'A ladder, yes.', 'Uma escada, é.'),
  l2: s(0, 'I can see the steps.', 'Dá para ver os degraus.'),
  l3: s(1, 'It is a ladder.', 'É uma escada.'),
  l4: s(6, 'I wrote down: ladder.', 'Anotei: escada.'),
  l5: s(5, 'There is a dead bulb in the corridor.', 'Tem uma lâmpada queimada no corredor.'),
  // and back
  w1: s(6, 'What chair?', 'Que cadeira?'),
  w2d: s(6, 'It says dog here.', 'Aqui está escrito cachorro.'),
  w2l: s(6, 'It says ladder here.', 'Aqui está escrito escada.'),
  r1: s(5, 'A chair?', 'Uma cadeira?'),
  r2: s(3, 'Well, it has a seat.', 'Bom, tem assento.'),
  // the book
  n1: s(4, 'Whose book is that?', 'De quem é esse livro?'),
  n2: s(4, 'I will get it. Here. Read it to us.', 'Eu pego. Toma. Lê para a gente.'),
  e1: s(2, 'Never?', 'Nunca?'),
  e2: s(3, 'I can see them. The legs.', 'Estou vendo. As pernas.'),
  e3: s(1, 'It is growing.', 'Está crescendo.'),
  e4: s(5, 'The light! Turn off the light!', 'A luz! Apaga essa luz!'),
  f1: s(6, 'That? A chair?', 'Aquilo? Uma cadeira?'),
  f2: s(1, 'I can see it from here.', 'Eu estou vendo daqui.'),
  f3: s(5, 'Turn it off, please.', 'Apaga, por favor.'),
  // in the dark
  z1: s(4, 'Say it again. What was it?', 'Fala de novo. O que era mesmo?'),
  x1: s(4, 'Chair?', 'Cadeira?'),
  x2: s(0, 'One of those that fold.', 'Daquelas de dobrar.'),
  x3: s(2, 'Metal. Comfortable.', 'De metal. Confortável.'),
  x4: s(5, 'It is a chair.', 'É uma cadeira.'),
  x5: s(1, 'It has always been a chair.', 'Sempre foi uma cadeira.'),
  x6: s(3, 'Obviously.', 'Claro que é.'),
  x7: s(6, 'I wrote down: chair.', 'Anotei: cadeira.'),
  y1: s(5, 'It is still there! Turn it off!', 'Ainda está ali! Apaga!'),
  y2: s(5, 'You can turn the light on now.', 'Já pode acender.'),
  // leaving
  g1: s(5, 'We sat in the dark because of a chair?', 'A gente ficou no escuro por causa de uma cadeira?'),
  g2: s(4, 'And the book?', 'E o livro?'),
  g3: s(6, 'What book?', 'Que livro?'),
  g4: s(1, 'Can we go?', 'Pode ir embora?'),
} satisfies Record<string, Said>
export type Key = keyof typeof SAID

/** What everybody is told it is, in every line of the page that names it. */
export const NAME: Record<Form, Text> = {
  chair: x('a chair', 'uma cadeira'),
  dog: x('a dog', 'um cachorro'),
  ladder: x('a ladder', 'uma escada'),
  book: x('what the book says', 'o que o livro diz'),
}
const metal: Record<Form, Text> = {
  chair: x('a metal folding chair', 'uma cadeira dobrável de metal'),
  dog: x('a metal folding dog', 'um cachorro dobrável de metal'),
  ladder: x('a metal folding ladder', 'uma escada dobrável de metal'),
  book: x('what the book says', 'o que o livro diz'),
}
const on: Record<Form, string> = { chair: 'nela', dog: 'nele', ladder: 'nela', book: 'ali' }
export const title = (f: Form, L: Lang) => (L === 'en' ? `It is just ${NAME[f].en}.` : `É só ${NAME[f]['pt-BR']}.`)
export const tab = (f: Form, L: Lang) => (L === 'en' ? `SCP-2950 · Just ${NAME[f].en}` : `SCP-2950 · Só ${NAME[f]['pt-BR']}`)
/** The two paragraphs of the file that anybody may read. */
export const cover = (f: Form, L: Lang): [string, string] =>
  L === 'en'
    ? [`SCP-2950 is ${metal[f].en}. It is far more comfortable than it looks.`, 'Whoever sits there does not want to get up. After half an hour it takes force. After an hour, nobody can talk them out of it.']
    : [`SCP-2950 é ${metal[f]['pt-BR']}. É muito mais confortável do que parece.`, `Quem se senta ${on[f]} não quer mais levantar. Depois de meia hora, só à força. Depois de uma hora, ninguém convence a pessoa a sair.`]
export const COVER = {
  about: [x(cover('chair', 'en')[0], cover('chair', 'pt-BR')[0]), x(cover('chair', 'en')[1], cover('chair', 'pt-BR')[1])],
  contain: [
    x('It stays in an ordinary locker, the kind used for Safe objects.', 'Fica num armário comum, do tipo usado para objetos Safe.'),
    x('Testing is suspended, with very low priority. Nobody plans to start again.', 'Os testes estão suspensos, com prioridade muito baixa. Ninguém pretende voltar a eles.'),
  ],
}
/** The rest of the file, for the one person who may see it. */
export const HIDDEN = {
  cls: x('Safe for everybody else. Keter for you.', 'Safe para todo mundo. Keter para você.'),
  about: [
    x('Only you see from here on. SCP-2950 takes the form that most people think it has. That is why this file goes round to so many readers, and why it is so dull.', 'Daqui para baixo, só você vê. O SCP-2950 toma a forma que a maioria das pessoas acha que ele tem. Por isso esta ficha circula tanto, e por isso é tão sem graça.'),
    x('A book once described it as something able to end the world. The Foundation believed the book, and so it was. The Serpent’s Hand had worn itself out trying to keep that book from them.', 'Um livro já o descreveu como algo capaz de acabar com o mundo. A Fundação acreditou no livro, e foi isso que ele virou. A Mão da Serpente tinha se esgotado tentando impedir que o livro chegasse até ela.'),
    x('Afterwards almost everybody was made to forget. One person on each side still knows. On this side it is O5-6. Nobody has found out where the book came from.', 'Depois, quase todo mundo foi levado a esquecer. Uma pessoa de cada lado ainda sabe. Deste lado, é o O5-6. Ninguém descobriu de onde veio o livro.'),
  ],
  contain: [x('What really holds it is lack of interest. If somebody wants to run a test, O5-6 does not allow it.', 'O que contém de verdade é a falta de interesse. Se alguém quiser fazer um teste, o O5-6 não deixa.')],
  ours: x('In the file it is the majority of people who decide. Here it is four out of seven. The dog, the ladder, the many legs, the lines from the book and the wording of the letter are ours.', 'Na ficha, quem decide é a maioria das pessoas. Aqui, são quatro em sete. O cachorro, a escada, as muitas pernas, as frases do livro e o texto da carta são nossos.'),
}
export const PAGES: Text[] = [
  x('This was never a chair.', 'Isto nunca foi uma cadeira.'),
  x('It has more legs than the room has floor.', 'Tem mais pernas do que a sala tem chão.'),
  x('Four walls will not be enough.', 'Quatro paredes não vão bastar.'),
]
export const T = {
  en: {
    region: 'The front of the room', say: 'Say', chair: 'It is a chair.', comfy: 'It is very comfortable.', all: 'That is all.', dog: 'It looks like a dog.', ladder: 'It looks like a ladder.', was: 'It was a chair.', just: 'It is just a chair.',
    lamp: 'Lamp', off: 'Turn off the light', on: 'Turn on the light', where: { l: 'to the left', c: 'in front', r: 'to the right' }, sh: { chair: 'the shadow of a chair', dog: 'the shadow of a dog', ladder: 'the shadow of a ladder', book: 'a shadow with too many legs' },
    book: 'Pick up the book', read: 'Read aloud', shut: 'The book is gone.', open: 'Open the envelope', there: 'The room is empty. There is an envelope on the chair.', it: { chair: 'It is a chair now.', dog: 'It is a dog now.', ladder: 'It is a ladder now.', book: 'It is not a chair any more. It has too many legs.' },
    letter: ['To whoever has the post now,', 'The file is dull on purpose. While most people think it is a chair, it is a chair.', 'It has been something else. A book said it was the end of the world. We believed the book, and that is what it became. Then we made everybody forget. One person on each side still knows: one in the Serpent’s Hand, and one here. Here, from now on, it is you.', 'Nobody has found out where that book came from. Neither did I. Keep looking.', 'If somebody takes an interest in the chair, change the subject.'], sign: 'O5-6',
    ours: ['The shapes it takes in this room are ours.', 'The shapes it takes in this room and the lines of the book are ours.'],
    next: 'Call in the next group', again: 'Read the letter again', file: 'Read the file again', off0: 'The lights are out.', on0: 'The lights are on.',
  },
  'pt-BR': {
    region: 'A frente da sala', say: 'Dizer', chair: 'É uma cadeira.', comfy: 'É muito confortável.', all: 'É só isso.', dog: 'Parece um cachorro.', ladder: 'Parece uma escada.', was: 'Era uma cadeira.', just: 'É só uma cadeira.',
    lamp: 'Lâmpada', off: 'Apagar a luz', on: 'Acender a luz', where: { l: 'à esquerda', c: 'de frente', r: 'à direita' }, sh: { chair: 'sombra de cadeira', dog: 'sombra de cachorro', ladder: 'sombra de escada', book: 'sombra com pernas demais' },
    book: 'Pegar o livro', read: 'Ler em voz alta', shut: 'O livro sumiu.', open: 'Abrir o envelope', there: 'A sala ficou vazia. Tem um envelope na cadeira.', it: { chair: 'Agora é uma cadeira.', dog: 'Agora é um cachorro.', ladder: 'Agora é uma escada.', book: 'Já não é uma cadeira. Tem pernas demais.' },
    letter: ['Para quem ficou com o cargo,', 'A ficha é chata de propósito. Enquanto a maioria achar que é uma cadeira, é uma cadeira.', 'Já foi outra coisa. Um livro dizia que era o fim do mundo. A gente acreditou no livro, e foi isso que ela virou. Depois fizemos todo mundo esquecer. Uma pessoa de cada lado ainda sabe: uma na Mão da Serpente e uma aqui. Aqui, de hoje em diante, é você.', 'Ninguém descobriu de onde veio aquele livro. Eu também não. Continue procurando.', 'Se alguém se interessar pela cadeira, mude de assunto.'], sign: 'O5-6',
    ours: ['As formas que ela toma nesta sala são nossas.', 'As formas que ela toma nesta sala e as frases do livro são nossas.'],
    next: 'Chamar a próxima turma', again: 'Ler a carta de novo', file: 'Ler a ficha de novo', off0: 'A luz está apagada.', on0: 'A luz está acesa.',
  },
}
export const HERE = [
  x('You are showing SCP-2950 to seven new employees. Press the sentence at the bottom to say it.', 'Você está apresentando o SCP-2950 a sete funcionários novos. Aperte a frase embaixo para dizer.'),
  x('The lamp on the floor slides sideways: drag it, or use the arrow keys. The button next to it turns the light off and on.', 'A lâmpada no chão corre para os lados: arraste, ou use as setas do teclado. O botão do lado dela apaga e acende a luz.'),
  x('The sentence changes with what you are seeing.', 'A frase muda conforme o que você está vendo.'),
]
