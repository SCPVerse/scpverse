// Clearance: five levels, read from notes that already exist. Nothing on the site is ever locked by them.
// All they add is ink: a second, third and fourth footnote on some files. The scale from 0 to 4 follows the wiki's
// "Security Clearance Levels"; the short names, the tasks and the wording of every footnote are ours.
import { ARCHIVE } from '../scp/all-archive'
import { pick } from '../scp/pick'
import { getNote } from '../store'

type T2 = { en: string; pt: string }
export type Level = 0 | 1 | 2 | 3 | 4

const num = (k: string): number => {
  const v = getNote<unknown>(k, null)
  return typeof v === 'number' && Number.isFinite(v) ? v : 0
}
const x = (en: string, pt: string): T2 => ({ en, pt })

export const LEVELS: Record<Level, { name: T2; how: T2; opens: T2 }> = {
  0: {
    name: x('Visitor', 'Visitante'),
    how: x('You came in.', 'Você entrou.'),
    opens: x('Every file, every room and every game on the site. That does not change with the level.', 'Todas as fichas, salas e jogos do site. Isso não muda com o nível.'),
  },
  1: {
    name: x('In orientation', 'Em orientação'),
    how: x('Read “Everything in one minute” to the end.', 'Leia “Tudo em um minuto” até o fim.'),
    opens: x('Your badge goes from level 0 to level 1. The footnotes start at the next one.', 'O seu crachá passa do nível 0 para o nível 1. As notas de rodapé começam no próximo.'),
  },
  2: {
    name: x('Research', 'Pesquisa'),
    how: x('Finish one night shift.', 'Termine um plantão da noite.'),
    opens: x('On some files, a footnote written by hand by whoever studies the object.', 'Em algumas fichas, uma nota à mão de quem estuda o objeto.'),
  },
  3: {
    name: x('Senior research', 'Pesquisa sênior'),
    how: x('Besides the night shift, do one of these: solve five envelopes at the case desk, follow three red strings to the torn file, or send five calls to the right team in a single night at dispatch.', 'Além do plantão, faça uma destas coisas: resolva cinco envelopes na mesa do caso, siga três fios vermelhos até a ficha arrancada ou acerte a equipe de cinco chamadas numa mesma noite no despacho.'),
    opens: x('A note on how the object was found, when anybody knows.', 'Uma nota sobre como o objeto foi achado, quando se sabe.'),
  },
  4: {
    name: x('Sector management', 'Chefia de setor'),
    how: x('Besides senior research, choose a sector and leave some work of your own in the archive: the file of one object from the crate, or three witnesses heard for the second account.', 'Além da pesquisa sênior, escolha um setor e deixe trabalho seu no arquivo: a ficha de um objeto da caixa ou três testemunhas ouvidas no segundo relato.'),
    opens: x('On a few files, one line from whoever is in charge.', 'Em poucas fichas, uma linha de quem chefia.'),
  },
}

const SECTORS = ['research', 'containment', 'taskforce', 'antimemetics']

/** Each level needs the one before it, except that a finished night shift also counts as orientation:
 *  "Start over" puts `first.step` back to 0, and nobody should go down because they watched the slides again. */
export const levelNow = (): Level => {
  if (num('shift.nights') < 1) return num('first.step') >= 4 ? 1 : 0
  if (num('rec.daily.best') < 5 && num('rec.board.best') < 3 && num('rec.dispatch.best') < 5) return 2
  const sector = getNote<unknown>('me.sector', null)
  const work = getNote<unknown[]>('create.list', []).length > 0 || num('rec.second.best') >= 3
  return typeof sector === 'string' && SECTORS.includes(sector) && work ? 4 : 3
}

/** 2 = whoever studies it, by hand. 3 = how it was found: from the wiki article, or, when the article does not say,
 *  a small detail of ours that starts by admitting it. 4 = one line from management. */
export const NOTES: Record<string, { 2?: T2; 3?: T2; 4?: T2 }> = pick(ARCHIVE, 'notes')
