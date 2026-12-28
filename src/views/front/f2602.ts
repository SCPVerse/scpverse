import './f2602.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A building in England that used to be a library. Nobody manages to write about it without saying so, over and over.', 'Um prédio na Inglaterra que já foi uma biblioteca. Ninguém consegue escrever sobre ele sem repetir isso, várias vezes.'),
  lay: 'side',
  at: '40% 20%',
  words: true,
}
