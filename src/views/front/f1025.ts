import './f1025.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A hardback of some 1,500 pages on common illnesses. They say that whoever reads a page catches the illness that is on it.', 'Um livro de capa dura com umas 1.500 páginas de doenças comuns. Dizem que quem lê uma página pega a doença que está nela.'),
  lay: 'card',
  at: '50% 50%',
}
