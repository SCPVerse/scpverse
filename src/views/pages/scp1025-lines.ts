// SCP-1025: the words. The same six gestures, read through whatever title is at the top of the sheet.
// The titles are old on purpose: things that doctors or grandmothers once named and nobody diagnoses today.
import type { Lang } from '../../i18n'

type Text = Record<Lang, string>
const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export type Sign = 'cough' | 'nose' | 'foot' | 'sigh' | 'rub' | 'tall' | 'still'
/** Order of the rows on every sheet. */
export const SIGNS: Sign[] = ['cough', 'nose', 'foot', 'sigh', 'rub', 'tall', 'still']
/** What happened, and nothing else. */
export const FACT: Record<Sign, Text> = {
  cough: x('coughed', 'tossiu'),
  nose: x('scratched the nose', 'coçou o nariz'),
  foot: x('tapped a foot', 'balançou o pé'),
  sigh: x('sighed', 'suspirou'),
  rub: x('rubbed an arm', 'esfregou o braço'),
  tall: x('sat up straight', 'endireitou as costas'),
  still: x('sat there', 'ficou ali'),
}
export type PageId = 'chill' | 'dance' | 'home' | 'bike' | 'none'
interface Page { name: Text; /** Printed under the name. */ about: Text; read: Record<Sign, Text> }
export const PAGES: Record<PageId, Page> = {
  chill: {
    name: x('A chill', 'Friagem'),
    about: x('A grandmother’s illness. It comes in through bare feet.', 'Doença de avó. Entra pelo pé descalço.'),
    read: {
      cough: x('Caught the chill', 'Pegou friagem'), nose: x('Cold nose', 'Nariz gelado'), foot: x('Shivering', 'Treme de frio'), sigh: x('Blowing to keep warm', 'Soprou para se esquentar'),
      rub: x('Goosebumps', 'Arrepio no braço'), tall: x('Stiff with cold', 'Endureceu de frio'), still: x('Saving heat', 'Poupando calor'),
    },
  },
  dance: {
    name: x('Tarantism', 'Tarantismo'),
    about: x('An illness of the 1600s. A spider bites, and the person cannot stop dancing.', 'Doença dos anos 1600. Uma aranha pica, e a pessoa não para de dançar.'),
    read: {
      cough: x('Coughed in time', 'Tossiu no compasso'), nose: x('Scratched the bite', 'Coçou a picada'), foot: x('Started to dance', 'Começou a dançar'), sigh: x('Worn out from dancing', 'Cansou de dançar'),
      rub: x('Another bite, on the arm', 'Outra picada, no braço'), tall: x('Making room to dance', 'Abriu espaço para dançar'), still: x('Waiting for the music', 'Esperando a música'),
    },
  },
  home: {
    name: x('Nostalgia', 'Nostalgia'),
    about: x('An illness of 1688. Doctors gave this name to being far from home.', 'Doença de 1688. Era o nome que os médicos davam a estar longe de casa.'),
    read: {
      cough: x('Swallowed a sob', 'Engoliu o choro'), nose: x('Wiped away a tear', 'Enxugou uma lágrima'), foot: x('Walking home in thought', 'Quer voltar a pé'), sigh: x('Sighed for somebody', 'Suspirou por alguém'),
      rub: x('Misses a hug', 'Falta de um abraço'), tall: x('Looked for a window', 'Procurou uma janela'), still: x('Miles away', 'Longe, em pensamento'),
    },
  },
  bike: {
    name: x('Bicycle face', 'Cara de bicicleta'),
    about: x('An illness of the 1890s. Newspapers warned everybody who rode a bicycle.', 'Doença dos anos 1890. Os jornais avisavam quem andava de bicicleta.'),
    read: {
      cough: x('Swallowed road dust', 'Engoliu poeira'), nose: x('Wind in the nose', 'Vento no nariz'), foot: x('Still pedalling', 'Continua pedalando'), sigh: x('Top of the hill', 'Acabou a ladeira'),
      rub: x('Sore from the handlebars', 'Braço de guidão'), tall: x('Sitting on a saddle', 'Sentou no selim'), still: x('Eyes on the road', 'Olho na estrada'),
    },
  },
  none: {
    name: x('None', 'Nenhuma'),
    about: x('He never opened the book.', 'Ele nunca abriu o livro.'),
    read: {
      cough: x('The voice got deeper', 'A voz engrossou'), nose: x('Longer fingers', 'Dedos mais compridos'), foot: x('The legs no longer fit', 'A perna não cabe mais'), sigh: x('Eyed the ceiling grating', 'Olhou a grade do teto'),
      rub: x('The sleeve got short', 'A manga encurtou'), tall: x('Grew', 'Cresceu'), still: x('Growing slowly', 'Crescendo devagar'),
    },
  },
}
const POOL: PageId[] = ['chill', 'dance', 'home', 'bike']
/** Which pages are read tonight: coming back moves every title to another person. */
export const pagesOf = (run: number): PageId[] => [...[0, 1, 2].map((i) => POOL[(run + i) % POOL.length]), 'none']

/** Not the numbers of the article: the people who had those did not come out of it well, and these do. */
export const WHO = [x('person 1', 'pessoa 1'), x('person 2', 'pessoa 2'), x('person 3', 'pessoa 3')]

/** Everything said out loud. Keys are 1025.<name> in pesquisa/falas/1025.json. */
export const SAY = {
  hi: x('Whoever reads that book catches what is on the page. That is what they say. If something looks like a symptom, mark it on the glass.', 'Quem lê esse livro pega a doença da página. É o que andam dizendo. Se alguma coisa parecer sintoma, risque no vidro.'),
  open2: x('Another person, another page. Keep an eye on the feet.', 'Outra pessoa, outra página. Fique de olho nos pés.'),
  open3: x('This one came in sighing. I wrote it down already.', 'Esta aí já entrou suspirando. Eu até anotei.'),
  open4: x('The next one is our colleague. He never opened the book. But look closely. The chalk line is how tall he was yesterday.', 'O próximo é o nosso colega. Ele nunca abriu o livro. Mas olhe bem. O risco de giz é a altura dele ontem.'),
  yes1: x('You saw it too, right? I am putting a mask on. Just in case.', 'Você também viu, né? Vou pôr a máscara. Só por garantia.'),
  no1: x('Nothing? I heard a cough. Well, the glass is there if you need it.', 'Nada? Eu ouvi uma tosse. Bom, o vidro está aí se precisar.'),
  yes2: x('I knew it. I am sealing the booth from the inside.', 'Eu sabia. Vou fechar a cabine por dentro.'),
  no2: x('Nothing again? Not even the foot?', 'Nada de novo? Nem o pé?'),
  yes3: x('I counted the coughs again, and I think there were more. I will correct it with my pen.', 'Contei as tosses de novo e acho que foram mais. Vou corrigir com a minha caneta.'),
  no3: x('Another blank sheet? I counted a lot of coughs. I will write that down with my pen.', 'Outra ficha em branco? Eu contei muitas tosses. Vou anotar com a minha caneta.'),
  gone: x('He is gone! The chair is empty! He grew and got out through the ceiling!', 'Ele sumiu! A cadeira está vazia! Cresceu e saiu pelo teto!'),
  left: x('Huh. He got up, typed his code and left. Through the door.', 'Ué. Ele levantou, digitou a senha e saiu. Pela porta.'),
  phone: x('I have read every exam. Nobody fell ill, not once. Your colleague left through the door, with his own code. Put the book in a locker and get some rest.', 'Li todos os exames. Ninguém adoeceu, nenhuma vez. O colega de vocês saiu pela porta, com a própria senha. Guardem o livro num armário e vão descansar.'),
}
export type SayId = keyof typeof SAY

export const T = {
  en: {
    book: 'Encyclopedia of common diseases', sheet: 'Observation sheet', who: 'Who read it', nobody: 'nobody', page: 'Page', signs: 'Signs', yet: 'nothing', taller: 'Looks taller', many: 'many coughs',
    ask: 'Ask them to read', start: 'Start watching', next: 'Next person', phone: 'Pick up the phone', all: 'See the four recordings', busy: 'Watching', reading: 'Reading',
    glass: 'The glass. On the other side somebody is sitting at a table. Press Enter to mark what you just saw.', me: 'Your colleague in the booth', o5: 'On the phone',
    first: 'They have to read first. The button is under the window.', first4: 'To start, press the button under the window.', check: 'Compare with the chalk line', wall: 'The chalk line: the same height as yesterday',
    endH: 'The four recordings, together', all4: (s: string) => `All four ${s}`, wait: 'All four sat there', well: 'All four are fine', slide: 'Wind the four recordings', play: 'Play the four again', none: 'nothing written',
    blank: 'Four blank sheets. The recordings agree with you: nothing happened there that does not happen in any waiting room.',
    same: 'The same gestures, in the same second. Your pen followed the title, as it does with anybody holding the sheet. It happened to that whole team, and the file does not know how it spreads.',
    one: (s: string) => `The same gestures, in the same second. Only one sheet has writing on it: ${s}.`,
    sealed: 'With sheets like these, the researchers in the file went three days without answering, shut in the booth, in suits. The colleague had left through the door.',
    calm: 'Everybody coughs now and then. There is coffee. The book went into a locker.', again: 'Watch again',
  },
  'pt-BR': {
    book: 'Enciclopédia das doenças comuns', sheet: 'Ficha de observação', who: 'Quem leu', nobody: 'ninguém', page: 'Página', signs: 'Sinais', yet: 'nada', taller: 'Parece mais alto', many: 'muitas tosses',
    ask: 'Pedir que leia', start: 'Começar a observar', next: 'Próxima pessoa', phone: 'Atender o telefone', all: 'Ver as quatro gravações', busy: 'Observando', reading: 'Lendo',
    glass: 'O vidro. Do outro lado há uma pessoa sentada a uma mesa. Aperte Enter para riscar o que você acabou de ver.', me: 'Colega de cabine', o5: 'No telefone',
    first: 'Primeiro a pessoa precisa ler. O botão fica embaixo da janela.', first4: 'Para começar, aperte o botão embaixo da janela.', check: 'Comparar com o risco de giz', wall: 'Risco de giz: a mesma altura de ontem',
    endH: 'As quatro gravações, juntas', all4: (s: string) => `Cada um dos quatro ${s}`, wait: 'Os quatro ficaram ali', well: 'Os quatro estão bem', slide: 'Correr as quatro gravações', play: 'Tocar as quatro de novo', none: 'nada escrito',
    blank: 'Quatro fichas em branco. As gravações concordam com você: ali não aconteceu nada que não aconteça em qualquer sala de espera.',
    same: 'Os mesmos gestos, no mesmo segundo. A sua caneta seguiu o título, como segue a de qualquer pessoa com a ficha na mão. Aconteceu com aquela equipe inteira, e a ficha não sabe como isso se espalha.',
    one: (s: string) => `Os mesmos gestos, no mesmo segundo. Só uma ficha tem coisa escrita: ${s}.`,
    sealed: 'Com fichas assim, os pesquisadores do arquivo ficaram três dias sem responder, fechados na cabine, de traje. O colega tinha saído pela porta.',
    calm: 'Todo mundo tosse de vez em quando. Tem café. O livro foi para o armário.', again: 'Observar outra vez',
  },
}
