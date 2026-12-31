import './front.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A green book with no title, one line inside and every other page blank. Whoever reads it dreams a whole adventure that night, and is the hero of it.', 'Um livro verde sem título, com uma linha escrita e todas as outras páginas em branco. Quem lê sonha naquela noite com uma aventura inteira, e é o herói dela.'),
  lay: 'side',
  at: '50% 50%',
}
