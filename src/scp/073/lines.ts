// SCP-073: what he says, what is written on the notes, and the gate log of eight hundred pages. The log is a pure function
// of the page number, so any page a visitor stops at can be read, and he can be checked against it word by word.
import type { Text } from '../../ui/scp-page'
import type { Lang } from '../../i18n'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

// ------------------------------------------------------------------ what he says (every one of these has a voice)
export const SAY: Record<string, Text> = {
  'hi-m': x('Good morning.', 'Bom dia.'),
  'hi-a': x('Good afternoon.', 'Boa tarde.'),
  'hi-n': x('Good evening.', 'Boa noite.'),
  shirt: x('Is your shirt cotton? Then I will stay over here, so I do not ruin it.', 'A sua camisa é de algodão? Então fico por aqui, para não estragar.'),
  hands: x('That book is paper. If I hold it, it is lost. Would you turn the pages for me?', 'Esse livro é de papel. Se eu pegar, ele se perde. Pode virar as páginas para mim?'),
  read: x('I have read those two. Next, please.', 'Essas duas eu já li. A próxima, por favor.'),
  faster: x('You may go faster.', 'Pode ir mais rápido.'),
  pick: x('Now open it anywhere and touch a line. I will close my eyes.', 'Agora abra em qualquer lugar e toque numa linha. Eu fecho os olhos.'),
  unseen: x('You have not shown me that page yet.', 'Essa página você ainda não me mostrou.'),
  seen: x('Now you have. Thank you.', 'Agora mostrou. Obrigado.'),
  more: x('Another line, if you like. Or turn the page.', 'Outra linha, se quiser. Ou vire a página.'),
  // what he noticed on that line
  coffee: x('There is a coffee stain on the end of it.', 'Há uma mancha de café no final.'),
  dry: x('The pen was running dry.', 'A caneta estava acabando.'),
  thumb: x('And the thumb of whoever wrote it, in ink.', 'E o polegar de quem escreveu, em tinta.'),
  under: x('Underlined twice. The second time, harder.', 'Sublinhado duas vezes. Na segunda, com mais força.'),
  // his arms, his forehead
  arms: x('Metal? You are right. They have been like this as long as I can remember.', 'Metal? É verdade. São assim desde que eu me lembro.'),
  arms2: x('Yes. I had stopped noticing.', 'Sim. Eu já não estava reparando.'),
  mark: x('Let us go on to the next page, please.', 'Vamos passar à próxima página, por favor.'),
  mark2: x('Let us go on, please.', 'Vamos continuar, por favor.'),
  // the two notes
  two: x('Two notes fell out of the book. Hold them up for me, one at a time. From there is fine.', 'Caíram dois bilhetes do livro. Levante um de cada vez para eu ver. Daí mesmo está bom.'),
  other: x('And the other one.', 'E o outro.'),
  first: x('The one about the open door came first. On the other, the pen was running dry.', 'O da porta aberta veio primeiro. No outro, a caneta já falhava.'),
  hand: x('The same hand wrote both. Put them back in the book, somebody will ask.', 'A mesma mão escreveu os dois. Ponha de volta no livro, ainda vão perguntar por eles.'),
  away: x('Not in my hand. Those two are still needed.', 'Na minha mão, não. Esses dois ainda fazem falta.'),
  // the third
  third: x('This one has a stamp. This one you may give to me.', 'Este tem um carimbo. Este pode me dar.'),
  sorry: x('I am sorry about the paper. The text is with me.', 'Desculpe pelo papel. O texto está comigo.'),
  well: x('If all of this is gone, the good water is behind the second, crossed out, third wall. Dig slowly.', 'Se tudo isto acabar, a água boa fica atrás da segunda, riscado, terceira parede. Cave devagar.'),
  only: x('Now it is kept only here. I gave my word not to tell.', 'Agora só está guardado aqui. Dei a minha palavra de que não conto.'),
  // the blank sheet
  blank: x('There is one sheet left. I can keep something of yours, if you want to write it down.', 'Sobrou uma folha. Posso guardar alguma coisa sua, se quiser escrever.'),
  sure: x('If you give it to me, it does not come back. Would you like to think about it?', 'Se me der, não volta. Prefere pensar um pouco?'),
  empty: x('There is nothing written on it. Keep the sheet, it is a good one.', 'Não tem nada escrito. Fique com a folha, ela está boa.'),
  mine: x('It is with me:', 'Está comigo:'),
  kept: x('That is fine. With you, the paper lasts.', 'Está bem. Com você, o papel dura.'),
  // the boxes
  boxes: x('May I help you with the boxes?', 'Posso ajudar com as caixas?'),
  tin: x('Steel. I can carry this one.', 'Aço. Esta eu levo.'),
  crate: x('Plastic. This one too.', 'Plástico. Esta também.'),
  card: x('That one is cardboard. The bottom would fall out before the door.', 'Essa é de papelão. O fundo cai antes de eu chegar à porta.'),
  bye: x('I am sorry to leave you the heavy one. Until the next page.', 'Desculpe deixar a mais pesada com você. Até a próxima página.'),
  // coming back
  you: x('You wrote:', 'Você escreveu:'),
  go: x('We can go on from there.', 'Podemos continuar dali.'),
  sworn: x('Agreed. It stays with me, and I will not say it again.', 'Combinado. Continua comigo, e eu não digo mais.'),
  secret: x('What you gave me is still with me. You asked me not to say it.', 'O que você me deu continua comigo. Você pediu para eu não dizer.'),
  promise: x('I promised not to tell.', 'Prometi não contar.'),
}

/** Said with a number in it, so without a voice. */
export const DAYS = (n: number, L: Lang) => (L === 'en' ? (n === 0 ? 'That was earlier today.' : n === 1 ? 'That was yesterday.' : `It has been ${n} days.`) : n === 0 ? 'Foi hoje mesmo.' : n === 1 ? 'Foi ontem.' : `Faz ${n} dias.`)
export const WHERE = (p: number, L: Lang) => (L === 'en' ? `We stopped at page ${p}.` : `Paramos na página ${p}.`)
export const LINE = (p: number, i: number, L: Lang) => (L === 'en' ? `Page ${p}, ${['first', 'second', 'third', 'fourth', 'fifth'][i]} line.` : `Página ${p}, ${['primeira', 'segunda', 'terceira', 'quarta', 'quinta'][i]} linha.`)

// ------------------------------------------------------------------ the page
export const T = {
  name: x('Cain', 'Caim'),
  room: x('SCP-073, the copy room', 'SCP-073, a sala da cópia'),
  next: x('Turn the page', 'Virar a página'),
  prev: x('Turn back a page', 'Voltar uma página'),
  book: x('The gate log, on a glass stand. The arrow keys turn pages, with Shift thirty at a time.', 'O livro da portaria, num suporte de vidro. As setas viram páginas, com Shift trinta de cada vez.'),
  page: x('page', 'página'),
  slip: x('Turn quickly. He likes it.', 'Vire depressa. Ele gosta.'),
  slipHold: x('Hold the corner and let the pages run.', 'Segure a ponta e deixe as páginas correrem.'),
  slipTwo: x('Lift the note until his eyes follow it.', 'Levante o bilhete até os olhos dele acompanharem.'),
  slipGive: x('Into the open hand.', 'Na mão aberta.'),
  slipBox: x('Push the boxes his way. He knows which ones he can touch.', 'Empurre as caixas para ele. Ele sabe em quais pode encostar.'),
  who: x('The archivist', 'Da arquivista'),
  him: x('Cain', 'Caim'),
  place: x('Write here', 'Escreva aqui'),
  field: x('Your sentence, on the last sheet', 'A sua frase, na última folha'),
  only: x('It stays in this browser and goes nowhere else.', 'Fica só neste navegador e não vai para outro lugar.'),
  keep: x('Keep the sheet', 'Ficar com a folha'),
  hush: x('Ask him not to say it again', 'Pedir que ele não diga mais'),
  again: x('Turn one more page', 'Virar mais uma página'),
  gave: x('The paper stayed on the table. The words left with him.', 'O papel ficou na mesa. As palavras saíram com ele.'),
  held: x('Your sheet is still white, and still yours.', 'A sua folha continua inteira, e continua sua.'),
  noteA: x('First note. Hold it up for him', 'Primeiro bilhete. Levantar para ele ver'),
  noteB: x('Second note. Hold it up for him', 'Segundo bilhete. Levantar para ele ver'),
  noteC: x('Stamped note. Drag it to his hand, or hold Enter for one second', 'Bilhete com carimbo. Arraste até a mão dele, ou segure Enter por um segundo'),
  sheet: x('Your sheet. Drag it to his hand, or hold Enter for one second', 'A sua folha. Arraste até a mão dele, ou segure Enter por um segundo'),
  tin: x('Steel film case. Push it to him', 'Lata de filme, de aço. Empurrar para ele'),
  crate: x('Plastic crate. Push it to him', 'Caixa de plástico. Empurrar para ele'),
  card: x('Cardboard box. Push it to him', 'Caixa de papelão. Empurrar para ele'),
  fell: x('Two notes slid out of the book.', 'Dois bilhetes escorregaram do livro.'),
  dust: x('The paper turned brown where he held it, and fell apart.', 'O papel escureceu onde ele segurou e se desfez.'),
  holdOn: x('Hold for one second to give it.', 'Segure por um segundo para entregar.'),
}
export const HERE: Text[] = [
  x('Cain remembers every word he reads, but paper falls apart in his hands. You turn the pages for him, ask him any line, and decide what to put in his hand.', 'O Caim lembra cada palavra que lê, mas o papel se desfaz na mão dele. Você vira as páginas, pergunta qualquer linha e decide o que entregar.'),
  x('Drag a page by any point. Drag quickly and many turn at once; keep holding and they go on turning.', 'Arraste a página por qualquer ponto. Se for depressa, várias viram de uma vez; se não soltar, elas continuam virando.'),
  x('With the keyboard: arrows turn pages, Shift with an arrow turns thirty, Tab reaches lines and notes, and Enter held for a second gives a note.', 'No teclado: as setas viram páginas, Shift com seta vira trinta, Tab chega às linhas e aos bilhetes, e Enter segurado por um segundo entrega.'),
]

// ------------------------------------------------------------------ the notes
/** `~word~` is crossed out. `ink` is how much ink the pen still had, from the first letter to the last. */
export interface Note { t: Text; sign?: string; stamp?: Text; ink: [number, number] }
export const NOTES: Record<'a' | 'b' | 'c', Note> = {
  a: { t: x('The archive door was open last night. I closed it myself.', 'A porta do arquivo estava aberta ontem à noite. Eu mesma fechei.'), sign: 'R.', ink: [1, 0.9] },
  b: { t: x('Nobody opened the archive last night. I was there the whole time.', 'Não abriram o arquivo ontem à noite. Eu fiquei lá o tempo todo.'), sign: 'R.', ink: [0.85, 0.4] },
  c: { t: x('If all of this is gone, the good water is behind the ~second~ third wall. Dig slowly.', 'Se tudo isto acabar, a água boa fica atrás da ~segunda~ terceira parede. Cave devagar.'), stamp: x('DO NOT KEEP ON PAPER', 'NÃO GUARDAR EM PAPEL'), ink: [1, 1] },
}

// ------------------------------------------------------------------ the gate log
export const PAGES = 800
export const ROWS = 5
const WHO = ['C. Moreira', 'N. Prado', 'T. Okafor', 'L. Brandt', 'M. Sayeg', 'J. Tavares', 'R. Quint', 'A. Lindqvist', 'P. Nakano', 'D. Farias', 'S. Whitlock', 'E. Moura', 'H. Castellan', 'B. Ferrante', 'I. Duarte', 'G. Holloway', 'V. Peixoto', 'K. Aydin', 'O. Bastos', 'F. Lacerda', 'W. Dunne', 'Y. Teles', 'U. Barros', 'Z. Hartmann']
/** Came in with, went out with, left behind, came back for. */
const DID: Text[] = [x('came in with', 'entrou com'), x('went out with', 'saiu com'), x('left behind', 'esqueceu na portaria'), x('came back for', 'voltou para buscar'), x('asked about', 'perguntou por')]
const WHAT: Text[] = [
  x('a fish in a bucket', 'um peixe num balde'), x('a birthday cake, no name on it', 'um bolo de aniversário sem nome'), x('one roller skate', 'um pé de patins'), x('nine identical umbrellas', 'nove guarda-chuvas iguais'),
  x('a ladder, borrowed', 'uma escada emprestada'), x('a trombone', 'um trombone'), x('two left gloves', 'duas luvas da mão esquerda'), x('a clock that was right', 'um relógio que estava certo'),
  x('a box marked “not this one”', 'uma caixa escrita “não é esta”'), x('soup, still hot', 'uma sopa ainda quente'), x('a globe with no labels', 'um globo sem os nomes'), x('forty metres of rope', 'quarenta metros de corda'),
  x('a chair, for sitting', 'uma cadeira, para sentar'), x('a very quiet parrot', 'um papagaio muito quieto'), x('the wrong keys', 'as chaves erradas'), x('a wet coat, on a dry day', 'um casaco molhado, num dia seco'),
  x('three spoons from the canteen', 'três colheres da cantina'), x('a map of another building', 'a planta de outro prédio'), x('a lamp, switched on', 'um abajur aceso'), x('a snow globe, no snow', 'um globo de neve sem a neve'),
  x('a letter with no stamp', 'uma carta sem selo'), x('half a chessboard', 'meio tabuleiro de xadrez'), x('a kite', 'uma pipa'), x('a tie, still knotted', 'uma gravata já com o nó'),
  x('a bag of lemons', 'um saco de limões'), x('a magnet, held far away', 'um ímã, bem longe do corpo'), x('somebody else’s badge', 'o crachá de outra pessoa'), x('a plant in need of water', 'uma planta precisando de água'),
  x('a photo of this gate', 'uma foto desta portaria'), x('six metres of curtain', 'seis metros de cortina'), x('a jar of buttons', 'um pote de botões'), x('one very long key', 'uma chave muito comprida'),
]
const N: Record<number, Text> = { 1: x('a bicycle, by the lift', 'uma bicicleta, pelo elevador') }
const h = (a: number, b = 0) => {
  let v = Math.imul(a + 11, 2654435761) ^ Math.imul(b + 7, 1597334677)
  v = Math.imul(v ^ (v >>> 15), 2246822519)
  v ^= v >>> 13
  return (v >>> 0) / 4294967296
}
export type Kind = 'coffee' | 'cross' | 'dry' | 'thumb' | 'under'
const KINDS: Kind[] = ['coffee', 'cross', 'dry', 'thumb', 'under']
export interface Row { time: string; who: string; did: string; what: string; /** crossed out before `what` */ cross?: string; mark?: Kind }
/** The one line of a page that has something on it, and what. */
export const marked = (p: number): [number, Kind] => [Math.floor(h(p, 91) * ROWS), KINDS[Math.floor(h(p, 92) * KINDS.length)]]
export function row(p: number, i: number, L: Lang): Row {
  const morning = p % 2 === 1
  const m = (morning ? 6 * 60 : 13 * 60) + Math.floor(((i + h(p, i * 7 + 1) * 0.86) / ROWS) * (morning ? 390 : 530))
  const time = `${String(Math.floor(m / 60)).padStart(2, '0')}${L === 'en' ? ':' : 'h'}${String(m % 60).padStart(2, '0')}`
  const pick = <V>(a: V[], s: number) => a[Math.floor(h(p, i * 7 + s) * a.length)]
  const [mi, kind] = marked(p)
  const what = pick(WHAT, 4)
  const mark = mi === i ? kind : undefined
  let cross: string | undefined
  if (mark === 'cross') {
    const o = WHAT[(WHAT.indexOf(what) + 5 + Math.floor(h(p, 93) * 20)) % WHAT.length][L].split(/[ ,]/)
    cross = o.slice(0, 2).join(' ')
  }
  return { time, who: pick(WHO, 2), did: pick(DID, 3)[L], what: (p === 1 && i === 0 ? N[1] : what)[L], mark, cross }
}
/** The last line of the last page is whoever is reading it. */
export const lastRow = (now: Date, L: Lang): Row => ({ time: `${String(now.getHours()).padStart(2, '0')}${L === 'en' ? ':' : 'h'}${String(now.getMinutes()).padStart(2, '0')}`, who: L === 'en' ? 'You' : 'Você', did: L === 'en' ? 'came in with' : 'entrou com', what: L === 'en' ? 'a cotton shirt' : 'uma camisa de algodão' })
export const rowOf = (p: number, i: number, L: Lang, now: Date): Row => (p === PAGES && i === ROWS - 1 ? lastRow(now, L) : row(p, i, L))
/** Two pages a day, morning and afternoon, up to today. */
export function dayOf(p: number, now: Date, L: Lang): string {
  const d = new Date(now)
  d.setDate(d.getDate() - Math.floor((PAGES - p) / 2))
  return `${d.toLocaleDateString(L, { day: 'numeric', month: 'long' })}, ${L === 'en' ? (p % 2 ? 'morning' : 'afternoon') : p % 2 ? 'manhã' : 'tarde'}`
}
