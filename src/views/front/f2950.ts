import './f2950.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A metal folding chair. It is far more comfortable than it looks: after an hour in it, nobody can talk you into getting up.', 'Uma cadeira dobrável de metal. É muito mais confortável do que parece: depois de uma hora nela, ninguém convence você a levantar.'),
  lay: 'wide',
  at: '50% 45%',
}
