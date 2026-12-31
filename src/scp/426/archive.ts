// SCP-426: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

const x = (en: string, pt: string) => ({ en, pt })

export const archive: Archive = {
  nick: 'torradeira toaster primeira pessoa first person',
  notes: {
    2: x('I read yesterday’s notes again. I toast bread. I am asking a colleague to go over this page.', 'Reli as anotações de ontem. Eu faço torradas. Vou pedir a um colega que revise esta página.'),
    3: x('I was a wedding present, and there was no card in the box. When they came to take me from the house, about two months later, the fire brigade had already been there.', 'Eu fui presente de casamento, e na caixa não havia cartão. Quando vieram me buscar naquela casa, uns dois meses depois, os bombeiros já tinham passado por lá.'),
  },
}
