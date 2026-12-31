// SCP-1171: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '1171', contain: 'euclid', disrupt: 'vlam', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('It only shows on the windows of one house, and shutters hide them from the street.', 'Só aparece nas janelas de uma casa, e venezianas escondem tudo da rua.'),
      risk: x('All it does is write on the fogged glass.', 'Tudo o que faz é escrever no vidro embaçado.'),
    },
  },
  button: 's:M2.500 3h19v18h-19zM7 9l2 6 2.500-5 2.500 5 2.500-7',
  ink: '#17302f',
}
