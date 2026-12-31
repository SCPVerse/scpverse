// SCP-662: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '662', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('It only works when somebody rings it, and it serves that person.', 'Só funciona quando tocam o sino, e atende quem tocou.'),
      risk: x('The file says it is safe to handle and threatens nobody.', 'A ficha diz que o sino é seguro de manusear e não ameaça as pessoas.'),
    },
  },
  button: 'f:M12 1.500a2 2 0 0 1 2 2.200q6 2 6 11.300l2 4H2l2-4q0-9.300 6-11.300a2 2 0 0 1 2-2.200z',
  ink: '#5f7f86',
}
