import './f1025.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A hardback of some 1,500 pages on common illnesses. They say that whoever reads a page catches the illness that is on it.', 'Um livro de capa dura com umas 1.500 páginas de doenças comuns. Dizem que quem lê uma página pega a doença que está nela.'),
  ours: x('The entries here are not the ones in the article. The names at the top of the sheet, the people behind the glass, what they do and what the pen writes are SCPVerse’s choice. Nothing here is medical advice.', 'Os verbetes daqui não são os do artigo. Os nomes no alto da folha, as pessoas atrás do vidro, o que elas fazem e o que a caneta escreve são escolha do SCPVerse. Nada aqui é orientação médica.'),
  lay: 'card',
  at: '50% 50%',
}
