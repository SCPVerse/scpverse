// SCP-586: every word on the page. The two languages are two games: a wrong word only works in the language it came out in.
// Nothing here says what the storekeeper meant to write. Whoever plays sees it in the drawing beside her, never in words.
import type { Lang } from '../../i18n'
import type { Text } from '../../ui/scp-page'
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export type ThingId = 'cup' | 'cloth' | 'pastry' | 'boots' | 'egg' | 'pie' | 'mole' | 'clock' | 'pins'
/** What she is thinking of while she dictates, drawn: the cup, the whole thing, how it feels, its ends, its inside. */
export type Idea = 'cup' | 'all' | 'feel' | 'mouths' | 'in' | 'hole' | 'ring' | 'through' | 'bare' | 'go'
export interface Row { /** before the word, after it */ a: string; b: string; /** what comes out instead; the first one serves something on the shelf */ words: string[]; to?: ThingId; idea: Idea }
export const ROWS: Record<Lang, Row[]> = {
  'pt-BR': [
    { a: 'É uma ', words: ['xícara'], b: ' sem asa.', to: 'cup', idea: 'cup' },
    { a: 'É um ', words: ['pano', 'cabo', 'canto'], b: ' verde.', to: 'cloth', idea: 'all' },
    { a: 'É ', words: ['frito', 'trio', 'tio'], b: ' e duro.', to: 'pastry', idea: 'feel' },
    { a: 'Tem duas ', words: ['botas', 'focas', 'tocas'], b: '.', to: 'boots', idea: 'mouths' },
    { a: 'Por dentro é ', words: ['ovo', 'oito', 'ouro'], b: '.', to: 'egg', idea: 'in' },
    { a: 'É ', words: ['misto'], b: '.', idea: 'bare' },
    { a: '', words: ['Seja'], b: '.', idea: 'bare' },
    { a: '', words: [''], b: '', idea: 'go' },
  ],
  en: [
    { a: 'It is a ', words: ['cup'], b: ' with no handle.', to: 'cup', idea: 'cup' },
    { a: 'It is a green ', words: ['pie', 'pine', 'pike'], b: '.', to: 'pie', idea: 'all' },
    { a: 'There is a ', words: ['mole', 'hotel', 'role'], b: ' in it.', to: 'mole', idea: 'hole' },
    { a: 'It rings when you ', words: ['nap', 'tan', 'tape'], b: '.', to: 'clock', idea: 'ring' },
    { a: 'You can ', words: ['sew', 'ski', 'sneeze'], b: ' through it.', to: 'pins', idea: 'through' },
    { a: 'This is ', words: ['wit'], b: '.', idea: 'bare' },
    { a: '', words: ['Loot'], b: '.', idea: 'bare' },
    { a: '', words: [''], b: '', idea: 'go' },
  ],
}
/** The shelf, left to right and top to bottom, the first time. */
export const SHELF: Record<Lang, ThingId[]> = { 'pt-BR': ['boots', 'pastry', 'cup', 'egg', 'cloth'], en: ['clock', 'mole', 'cup', 'pins', 'pie'] }
export const NAME: Record<ThingId, Text> = {
  cup: x('Cup with no handle', 'Xícara sem asa'), cloth: x('Green tea towel', 'Pano de prato verde'), pastry: x('Yesterday’s fried pastry', 'Pastel de ontem'), boots: x('Shoebox with a pair of boots', 'Caixa de sapatos com um par de botas'), egg: x('Egg in an egg cup', 'Ovo no suporte'),
  pie: x('Green pie', 'Torta verde'), mole: x('Flowerpot with a mole', 'Vaso com uma toupeira'), clock: x('Alarm clock, asleep', 'Despertador dormindo'), pins: x('Pincushion and thread', 'Almofada de costura'),
}

/** What she says. `go`: a row begins. `done`: the sentence is on the paper. `ok`: it has found its thing. */
export const SAY: Record<'go' | 'done' | 'ok', Record<Lang, string[]>> = {
  go: {
    'pt-BR': ['Puxe o lápis até o fim da linha.', 'Agora, este aqui.', 'Deve ser o lápis. Troquei.', 'Vou ditar bem devagar.', 'Dito uma coisa, sai outra.', 'Só falta este. Uma frase curta.', 'Mais curta, então.', 'Chega, sem frase. Arraste o lápis até este aqui.'],
    en: ['Pull the pencil to the end of the line.', 'Now, this one.', 'Must be the pencil. I changed it.', 'I will say it very slowly.', 'I say one thing, another comes out.', 'Only this one left. A short sentence.', 'Shorter, then.', 'Enough, no words. Drag the pencil to this one.'],
  },
  done: {
    'pt-BR': ['Agora leve o risco até a xícara.', 'Pano?', 'Frito? Não era o lápis.', 'Botas...', 'Ovo. Esse eu sei onde fica.', 'Misto?', 'Nem uma palavra sozinha.', ''],
    en: ['Now take the line to the cup.', 'Pie?', 'Mole? It was not the pencil.', 'Nap...', 'Sew. I know where that goes.', 'Wit?', 'Not even one word by itself.', ''],
  },
  ok: {
    'pt-BR': ['Xícara, confere.', 'Pano de prato verde. Ora, serve.', 'O pastel de ontem. Confere!', 'Duas botas. Confere!', 'Um ovo. Quase tudo pronto.', '', '', 'Confere.'],
    en: ['Cup. Correct.', 'A green pie. Well, it fits.', 'One mole, in it. Correct!', 'It does ring. Correct!', 'Pins and thread. Nearly done.', '', '', 'Correct.'],
  },
}
export const MISS = {
  self: x('It slid off. Read what the paper says.', 'O risco escorregou. Leia o que está no papel.'),
  odd: x('That is not what the paper says.', 'O papel não fala dessa coisa.'),
  taken: x('That one already has its line.', 'Essa coisa já tem linha.'),
  none: x('There is nothing like that here. Run the pencil over the line again.', 'Isso não tem aqui. Passe o lápis de novo na linha.'),
}
export const HINT = {
  write: x('Pull the pencil along the line, or just tap the line.', 'Puxe o lápis pela linha, ou só dê um toque nela.'),
  pull: x('Read the sentence. What on the shelf is like that?', 'Leia a frase. O que na prateleira é assim?'),
  last: x('Take the line to the only one without a blue circle.', 'Leve o risco até o único sem círculo azul.'),
}

export const HERE: Text[] = [
  x('Write each line of the inventory and, without lifting the pencil, pull it to the thing the sentence describes.', 'Escreva cada linha do inventário e, sem tirar o lápis, puxe o risco até a coisa que a frase descreve.'),
  x('Drag along the line and on to the shelf. You can also tap the line and then tap the thing. On a keyboard, Enter writes, the arrows choose a thing, Enter joins them and Esc goes back to the line.', 'Arraste pela linha e siga até a prateleira. Também dá para tocar na linha e depois na coisa. No teclado, Enter escreve, as setas escolhem a coisa, Enter liga e Esc volta para a linha.'),
  x('Nothing is lost if you let go or get it wrong. If you stop, the storekeeper does one line and waits for you.', 'Nada se perde se você soltar ou errar. Se você parar, a almoxarife faz uma linha e espera.'),
]

export const T = {
  h: x('Inscribable Object', 'Objeto Ininscritível'),
  stage: x('A storeroom in the afternoon sun. A shelf of odd things, a sheet of inventory and, lying on the sheet, a short bent piece of pale green metal.', 'Um depósito no sol da tarde. Uma prateleira com coisas variadas, uma folha de inventário e, em cima da folha, um pedaço curto e torto de metal verde-claro.'),
  form: x('Inventory', 'Inventário'),
  when: x('4 pm', '16 h'),
  line: x('Line {n}', 'Linha {n}'),
  write: x('Write the line', 'Escrever a linha'),
  over: x('Go over the line again', 'Passar o lápis de novo'),
  self: x('The one on the sheet', 'O que está em cima da folha'),
  linked: x('already has its line', 'já tem linha'),
  wrote: x('On the paper: {s}', 'No papel: {s}'),
  blank: x('Nothing was written.', 'Nada foi escrito.'),
  end: x('One line blank, and not one wrong word in it. Signed.', 'Uma linha em branco e nenhuma palavra errada nela. Assinei.'),
  again: x('Next month’s sheet', 'A folha do mês que vem'),
}

/** The five words that come out wrong below the game: [what the text says, what is on the paper]. The first two are in the class bar. */
export const SLIPS: Record<Lang, [string, string][]> = { 'pt-BR': [['lugar', 'luar'], ['papel', 'pastel']], en: [['place', 'palace'], ['paper', 'pepper']] }
/** The back of the sheet. A word between asterisks is one of the other three. */
export const BACK = {
  h: x('What I tell the next shift', 'O que eu conto a quem pega o turno'),
  open: x('I run this storeroom. The Foundation keeps impossible things and gives each one a number. The one lying on my *sheep* is SCP-586. Where I write about it, one word comes out wrong. I underlined those in blue. The rest is about people and paper, and it came out fine.', 'Eu cuido deste depósito. A Fundação guarda coisas impossíveis e dá um número a cada uma. A que está em cima da minha *bolha* é o SCP-586. Onde eu escrevo sobre ele, uma palavra sai trocada. Sublinhei essas de azul. O resto fala de gente e de papel, e saiu direito.'),
  parts: [
    { h: x('What it is', 'O que é'), p: [x('A pale green metal object that, as far as I can tell, reminds people of a short *niece* of hose.', 'Um objeto de metal verde-claro que, ao que tudo indica, lembra um *pecado* de mangueira.')] },
    { h: x('What goes wrong', 'O que dá errado'), p: [
      x('Whoever writes a sentence about it gets at least one word wrong. The word that comes out is a real one, and has no business being there. I went to write “pipe” and got “pie”.', 'Quem escreve uma frase sobre ele erra pelo menos uma palavra. A que sai existe, só não cabe ali. Eu fui escrever “cano” e saiu “pano”.'),
      x('They tried it with two people. One sat a step away and wrote about a fox and a dog: all correct. The other was somewhere else, had only seen a photograph, and had to describe what was in it. That sentence came out wrong. What counts is the subject.', 'Testaram com duas pessoas. Uma sentou a um passo dali e escreveu sobre uma raposa e um cachorro: saiu tudo certo. A outra estava em outro lugar, só tinha visto uma foto e precisava descrever o que havia nela. Essa frase saiu errada. O que conta é o assunto.'),
      x('Short sentences do not help. Ten people copied two little words and got them right. Then they used the same two words to describe what they had been shown, and all ten got them wrong. In four other languages it was the same, each with its own wrong words.', 'Frase curta não ajuda. Dez pessoas copiaram duas palavrinhas e acertaram. Depois usaram as mesmas duas para descrever o que tinham visto, e as dez erraram. Em quatro outras línguas foi igual, cada uma com os seus erros.'),
    ] },
    { h: x('What we do', 'O que se faz'), p: [
      x('SCP-586 stays in a locked box of its own, at the *bark* of the storeroom.', 'O SCP-586 fica numa caixa trancada, só dele, no *mundo* do depósito.'),
      x('The key is at the main office, and a doctor has to sign for it.', 'A chave está no escritório principal, e só sai com a autorização de um doutor.'),
    ] },
    { h: x('What is no excuse', 'O que não é desculpa'), p: [x('A report on some other subject, full of mistakes, is laziness. People were saying that their desk was too close to the box, and the doctor put up a notice: the next one to try it gets a punishment. The notice has wrong words in it too.', 'Relatório sobre outro assunto, cheio de erro, é preguiça. Tinha gente dizendo que a mesa ficava perto demais da caixa, e o doutor deixou um aviso: quem tentar de novo ganha castigo. O aviso também saiu com palavra trocada.')] },
  ],
  fig: x('My drawing for the label. I left the arrows without words.', 'Meu desenho para a etiqueta. Deixei as setas sem palavras.'),
  bar: x('How the file classes it', 'Como a ficha classifica'),
}
export const OURS = x('The storekeeper, the storeroom, the things on the shelf, the sentences, the pencil line and the ending are SCPVerse creations. So are the pipe shape, the hole, the ringing, seeing through it, and where the box stands. Five words on this page are wrong on purpose, underlined in blue.', 'A almoxarife, o depósito, as coisas da prateleira, as frases, o risco e o fim são criação do SCPVerse. Também são nossos o formato de cano, o frio, as duas pontas abertas, o oco e o canto onde fica a caixa. Cinco palavras desta página estão erradas de propósito, sublinhadas em azul.')
