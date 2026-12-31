// SCP-529: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

const x = (en: string, pt: string) => ({ en, pt })

export const archive: Archive = {
  nick: 'gata gato metade meio cat half josie',
  notes: {
    2: x('She jumped on the scales. She weighs as much as half a cat, and she complained.', 'Ela subiu na balança. Pesa o que pesa meia gata e reclamou.'),
    3: x('The file does not say where she came from. The box she arrived in is still under the shelf, because she sleeps in it.', 'A ficha não diz de onde ela veio. A caixa em que chegou continua embaixo da prateleira, porque ela dorme lá.'),
    4: x('The cheese goes on my budget.', 'O queijo sai da minha verba.'),
  },
}
