// SCP-1230: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

const x = (en: string, pt: string) => ({ en, pt })

export const archive: Archive = {
  nick: 'livro verde heroi sonho fantasia green book hero dream',
  notes: {
    2: x('He remembered my dog’s name. I had only told him in the dream before last.', 'Ele lembrou o nome do meu cachorro. Eu só tinha contado dois sonhos atrás.'),
    3: x('It turned up in a small bookshop. The owner did not remember having bought it, and was trying to sell the papers a story about a magical book of dreams.', 'Apareceu numa livraria pequena. O livreiro não lembrava de ter comprado o livro e tentava vender aos jornais a história de um livro mágico de sonhos.'),
  },
}
