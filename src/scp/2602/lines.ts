// SCP-2602: every word on the page. The report was written twice, once in each language: a mention that is funny in one is
// often only long in the other. Whatever a mention says, it always says that the place used to be a library.
import type { Text } from '../../ui/scp-page'
import type { Lang } from '../../i18n'
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

/** {0}…{12} are the mentions, {a} {b} {c} the gaps. Without any of them the text still has to read well. */
export const REPORT: Text = x(
  'The building{0} stands at the end of a quiet street{1}. Its brick front{2} is mostly hidden by bushes{3}. In October it caught fire{4}. In the entrance{5}, the book trolley {a}{10}. The main hall{6} has {b}{11}. The back stairs{7} go down {c}{12}. The council’s plans do not match{8}. Conclusion: nothing unusual{9}.',
  'O prédio{0} fica no fim de uma rua calma{1}. A fachada de tijolo{2} quase some atrás dos arbustos{3}. Em outubro pegou fogo{4}. Na entrada{5}, o carrinho de livros {a}{10}. No salão{6} há {b}{11}. A escada do fundo{7} desce {c}{12}. A planta da prefeitura não bate{8}. Conclusão: tudo normal{9}.',
)
/** Three ways of saying each one. They get worse. The last three belong to the photographs. */
export const SAID: Record<Lang, string[][]> = {
  en: [
    [', which used to be a library,', ', an ex-library,', ', a library until 1988,'],
    [', as former libraries like it', ', quiet because there used to be a library on it', ', still whispering on account of the old library'],
    [', formerly a library’s,', ', red from all its years as a library,', ', upright only because it was once a library,'],
    [' that once belonged to a library', ', which do well in ex-library soil', ', tall from all that reading back when it was a library'],
    [', as former libraries will', ', having once been a library', ' out of nostalgia for being a library'],
    [' of the former library', ', which was also the way in when it was a library', ', a hole left in the wall when it stopped being a library'],
    [' of the former library', ', large from having been a library,', ', which has a ceiling because it used to be a library,'],
    [', from its library days,', ', which have steps because this was once a library,', ', diagonal ever since it stopped being a library,'],
    [', since they show the library it used to be', ', and for a former library they never do', ', which proves it used to be a library'],
    [' for a former library', ' for somewhere that used to be a library', ', gravity included, thanks to the former library'],
    [', having belonged to a library', ', a habit of ex-library trolleys', ', which is how books got about when this was a library'],
    [', for the old library’s reading group', ', the right size for a former library', ', where people read in whispers when it was a library'],
    [', the usual number for an ex-library', ', one for each floor the old library didn’t have', ', and the more of a library it was, the further they go'],
  ],
  'pt-BR': [
    [', que já foi uma biblioteca,', ', uma ex-biblioteca,', ', biblioteca até 1988,'],
    [', rua de antiga biblioteca', ', calma porque ali já houve uma biblioteca', ', que até hoje fala baixo por causa da antiga biblioteca'],
    [', que já foi de biblioteca,', ', vermelha de tanto ter sido biblioteca,', ', de pé só porque já foi biblioteca,'],
    [' da antiga biblioteca', ', que crescem bem em terra de ex-biblioteca', ', altos de tanto ler na antiga biblioteca'],
    [', coisa comum em ex-biblioteca', ', por já ter sido uma biblioteca', ' de saudade do tempo em que era biblioteca'],
    [' da antiga biblioteca', ', por onde se entrava quando era biblioteca', ', que também era a saída quando isto era biblioteca'],
    [' da antiga biblioteca', ', grande por ter sido de biblioteca,', ', que tem teto porque já foi biblioteca,'],
    [', do tempo em que era biblioteca,', ', que tem degraus por ter sido de biblioteca,', ', inclinada desde que deixou de ser biblioteca,'],
    [', por ser de quando era biblioteca', ', e planta de ex-biblioteca nunca bate', ', prova de que já foi uma biblioteca'],
    [' para uma ex-biblioteca', ' para um lugar que já foi biblioteca', ', até a gravidade, graças à antiga biblioteca'],
    [', por ter sido de biblioteca', ', mania de carrinho de ex-biblioteca', ', que era como se levava livro quando isto era biblioteca'],
    [', do clube de leitura da antiga biblioteca', ', medida certa para uma ex-biblioteca', ', onde se lia baixinho quando era biblioteca'],
    [', o normal numa ex-biblioteca', ', um para cada andar que a antiga biblioteca não tinha', ', e quanto mais foi biblioteca, mais desce'],
  ],
}
/** What the photographs put in the gaps. */
export const FILL: Text[] = [
  x('floats a hand’s width off the floor', 'flutua a um palmo do chão'),
  x('a stone table that seats twelve', 'uma mesa de pedra com doze lugares'),
  x('eleven flights', 'onze lances'),
]
export const PHOTO: { name: Text; ask: Text; found: Text; hot: Text; alt: Text }[] = [
  {
    name: x('The entrance.', 'A entrada.'),
    ask: x('Touch whatever looks odd.', 'Toque no que achar estranho.'),
    found: x('The trolley is a hand’s width off the floor. It worked in a library for years, so that is to be expected.', 'O carrinho está a um palmo do chão. Trabalhou anos numa biblioteca, é o que se espera dele.'),
    hot: x('The book trolley', 'O carrinho de livros'),
    alt: x('Black and white photograph. An entrance hall with a tiled floor. A trolley full of books hangs in the air, above its own shadow.', 'Foto em preto e branco. Um saguão de piso quadriculado. Um carrinho cheio de livros está parado no ar, acima da própria sombra.'),
  },
  {
    name: x('The main hall.', 'O salão.'),
    ask: x('Touch whatever looks odd.', 'Toque no que achar estranho.'),
    found: x('One stone table, twelve seats. You will find the same wherever a library used to have a reading group.', 'Uma mesa de pedra, doze lugares. É assim em todo lugar onde uma antiga biblioteca teve clube de leitura.'),
    hot: x('The table', 'A mesa'),
    alt: x('Black and white photograph. A tall hall with empty bookcases. In the middle, a slab of stone with twelve stools around it.', 'Foto em preto e branco. Um salão alto com estantes vazias. No meio, uma laje de pedra com doze bancos em volta.'),
  },
  {
    name: x('The back stairs.', 'A escada do fundo.'),
    ask: x('Touch the bottom.', 'Toque lá no fundo.'),
    found: x('Eleven flights down. The building has two floors. It adds up, because this used to be a library.', 'Onze lances para baixo. O prédio tem dois andares. A conta fecha, porque isto já foi uma biblioteca.'),
    hot: x('The bottom of the stairs', 'O fundo da escada'),
    alt: x('Black and white photograph, from the top of a stairwell. The stairs go round and round, much too far down.', 'Foto em preto e branco, do alto de uma escada. Os lances dão voltas e voltas, muito mais fundo do que deviam.'),
  },
]
/** Touching anything else in a photograph. */
export const FINE = x('Nothing wrong there, for a former library.', 'Aí está tudo certo, para uma ex-biblioteca.')

/** Mrs Whitlow, head of revision, by telephone. In Portuguese, Dona Alzira. */
export const SAY = {
  open: x('You don’t know the building. Good. Stay that way as long as you can.', 'Você não conhece o prédio. Ótimo. Continue assim enquanto der.'),
  how: x('Take the eraser and rub out whatever I’ve underlined.', 'Pegue a borracha e apague o que eu sublinhei.'),
  fact: x('That part is a fact. Facts stay.', 'Essa parte é fato. Fato fica.'),
  limit: x('That’s your lot. Four in ten come off. The rest just change clothes.', 'Pronto, é isso. De cada dez, saem quatro. O resto só troca de roupa.'),
  limit3: x('Only three, this time. You know too much already.', 'Desta vez, só três. Você já sabe demais.'),
  limit2: x('Two. We’re losing you.', 'Duas. Estamos perdendo você.'),
  limit1: x('One. Do you know anybody who has never heard of this place?', 'Uma. Você conhece gente que nunca ouviu falar daqui?'),
  gaps: x('The gaps are in the envelope. Every photograph wears the eraser down.', 'As lacunas estão no envelope. Cada foto gasta a borracha.'),
  looked: x('You looked at the photographs, didn’t you?', 'Você olhou as fotos, não olhou?'),
  full: x('Nothing missing now. Good luck to whoever has to read it.', 'Agora não falta nada. Boa sorte a quem for ler.'),
  leave: x('You can leave a gap empty. Sign whenever you like.', 'Pode deixar lacuna em branco. Assine quando quiser.'),
  line: x('One line left. What was it from 1988 to 2004? Put whatever you like.', 'Falta uma linha. O que funcionou ali de 1988 a 2004? Escreva o que quiser.'),
  lined: x('Leave it. That line comes back the same from every desk.', 'Deixe assim. Essa linha volta igual de todas as mesas.'),
  note: x('Now a note for the next reviser. Just don’t mention the building.', 'Agora um bilhete para o próximo revisor. Só não fale do prédio.'),
  own: x('That one you wrote all by yourself.', 'Essa você escreveu por conta própria.'),
  end: x('Lovely. It’s almost a text.', 'Está ótimo. Está quase um texto.'),
  again: x('Oh. It’s you again. The eraser comes ready worn, now.', 'Ah. É você de novo. A borracha já vem gasta.'),
} satisfies Record<string, Text>
export type Say = keyof typeof SAY

/** 1988 to 2004. What comes out, whatever goes in. The third is written before the visitor gets there, and breaks off. */
export const YEARS: { one: Text; two: Text; stop: Text; cut: Text; go: Text } = {
  one: x('It was mainly used as a former library.', 'Foi usado principalmente como ex-biblioteca.'),
  two: x('From 1988 on, it spent its days having been a library.', 'De 1988 em diante, passou os dias já tendo sido uma biblioteca.'),
  stop: x('On 29 April 1988 it stopped being a library.', 'Em 29 de abril de 1988 deixou de ser biblioteca.'),
  cut: x(' On the 30th', ' No dia 30'),
  go: x(' On the 28th, it was a library.', ' No dia 28, era uma biblioteca.'),
}

export const T = {
  h: x('Exbibliothetic', 'Ex-biblioteca'),
  sheet: x('Survey, 9 December 2004', 'Vistoria, 9 de dezembro de 2004'),
  who: x('Head of revision', 'Chefe de revisão'),
  envelope: x('Photos', 'Fotos'),
  openPhoto: x('Open the envelope of photographs', 'Abrir o envelope de fotos'),
  emptyEnv: x('The envelope is empty', 'O envelope está vazio'),
  gap: x('Gap in the report. Open the photograph: {n}', 'Lacuna no relatório. Abrir a foto: {n}'),
  put: x('Put it back', 'Guardar'),
  write: x('Write it down', 'Anotar na folha'),
  sign: x('Sign and hand it in', 'Assinar e entregar'),
  line: x('Use of the building, 1988 to 2004', 'Uso do prédio de 1988 a 2004'),
  blank: x('Leave it blank', 'Deixar em branco'),
  asis: x('Leave it like that', 'Deixar assim'),
  note: x('To the next reviser', 'Ao próximo revisor'),
  noteHint: x('anything at all', 'qualquer coisa'),
  pin: x('Pin it to the sheet', 'Prender na folha'),
  stamp: x('Revised', 'Revisto'),
  again: x('Send for another reviser', 'Chamar outro revisor'),
  found: x('This was on the desk, from the last reviser:', 'Estava na mesa, do último revisor:'),
  start: x('Take the next report', 'Pegar o próximo relatório'),
  // for ears
  rub: x('Underlined. Press to rub it out.', 'Sublinhado. Aperte para apagar.'),
  gone: x('Gone. The sentence closes up.', 'Saiu. A frase se fecha.'),
  back: x('It came back, in fresh ink: {t}', 'Voltou, em tinta fresca: {t}'),
  filled: x('Written in the gap: {t}', 'Escrito na lacuna: {t}'),
  report: x('The report', 'O relatório'),
  hand: x('A new reviser pulls the sheet across the desk and rubs out four others. The ones you had removed come back.', 'Um revisor novo puxa a folha pela outra ponta da mesa e apaga outras quatro. As que você tinha tirado voltam.'),
}
export const HERE: Text[] = [
  x('Rub the underlined words out of a report about a building. Some come off. After that they only change.', 'Apague com a borracha o que está sublinhado num relatório sobre um prédio. Uma parte sai. Depois disso, o resto só muda de jeito.'),
  x('Rub with the mouse or a finger, or just press on the words. On a keyboard, Tab goes from one to the next and Enter rubs it out.', 'Esfregue com o mouse ou o dedo, ou só aperte em cima das palavras. No teclado, Tab passa de uma para outra e Enter apaga.'),
  x('The photographs fill the gaps in the report and wear the eraser down. You can sign with gaps in it.', 'As fotos preenchem as lacunas do relatório e gastam a borracha. Dá para assinar com lacuna.'),
]
export const ABOUT: Text[] = [
  x('A building in an English town. It was a library from June 1921 to April 1988, and in October 2004 it became anomalous.', 'Um prédio numa cidade da Inglaterra. Foi biblioteca de junho de 1921 a abril de 1988 e, em outubro de 2004, ficou anômalo.'),
  x('Whoever writes or speaks about it has to keep saying that it used to be a library. The words are up to them. The information is always the same.', 'Quem escreve ou fala dele precisa repetir que já foi uma biblioteca. As palavras cada um escolhe. A informação é sempre a mesma.'),
  x('Whoever reads about it starts to think everything in there has the same cause. It passes when the subject is another building.', 'Quem lê sobre ele passa a achar que tudo ali tem a mesma causa. Quando o assunto é outro prédio, isso não acontece.'),
  x('What the building was between 1988 and 2004, the file cannot say. The people who try end up back at the library.', 'O que funcionou ali entre 1988 e 2004 a ficha não consegue dizer. Quem tenta acaba voltando à biblioteca.'),
]
export const CONTAIN: Text[] = [
  x('Tall trees and bushes hide the building, and only personnel go in. The town was given amnestics.', 'Árvores e arbustos altos escondem o prédio, e só entra quem é da Fundação. A cidade recebeu amnésticos.'),
  x('Papers about it are edited by people who hardly know it. They usually manage to take out four mentions in every ten.', 'Os papéis sobre ele passam por quem quase não o conhece. Costumam sair quatro de cada dez menções.'),
]
export const OURS = x(
  'The desk, the eraser, the report, the photographs and the people are an SCPVerse creation. The four in ten, the floating trolley and the basement that is far too big are in the file. The eleven flights, the two floors, the twelve seats and the eraser that wears down photo by photo are ours.',
  'A mesa, a borracha, o relatório, as fotos e as pessoas são criação do SCPVerse. As quatro de cada dez, o carrinho que flutua e o subsolo grande demais estão na ficha. Os onze lances, os dois andares, os doze lugares e a borracha que gasta a cada foto são nossos.',
)

const TAIL: Record<Lang, string[]> = {
  en: ['This used to be a library, by the way.', 'Best wishes from the former library.', 'P.S. It used to be a library.'],
  'pt-BR': ['Aliás, isto aqui já foi uma biblioteca.', 'Um abraço da ex-biblioteca.', 'P.S.: já foi uma biblioteca.'],
}
const ALONE = x('It used to be a library.', 'Já foi uma biblioteca.')
const ASIDE = x(', which used to be a library', ', que já foi uma biblioteca')
const PLACE: Record<Lang, RegExp> = { en: /\b(building|place|house)(?![\p{L}])/iu, 'pt-BR': /(?<![\p{L}])(prédio|predio|lugar|casa)(?![\p{L}])/iu }
/** The visitor’s own words, and what gets into them: [theirs, added, theirs]. `own` when they needed no help. */
export function joined(raw: string, L: Lang): { parts: [string, string, string]; own: boolean } {
  const t = raw.replace(/\s+/g, ' ').trim()
  if (!t) return { parts: ['', ALONE[L], ''], own: false }
  const end = /[.!?…]$/.test(t) ? '' : '.'
  if (/bibliotec|librar/i.test(t)) return { parts: [t + end, '', ''], own: true }
  const m = PLACE[L].exec(t)
  if (m) {
    const at = m.index + m[0].length
    const rest = t.slice(at) + end
    return { parts: [t.slice(0, at), ASIDE[L] + (/^[\s]/.test(rest) ? ',' : ''), rest], own: false }
  }
  const n = [...t].reduce((a, c) => a + c.codePointAt(0)!, 0)
  return { parts: [t + end, ` ${TAIL[L][n % 3]}`, ''], own: false }
}
