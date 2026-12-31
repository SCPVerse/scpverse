// SCP-173: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '173', contain: 'euclid', disrupt: 'vlam', risk: 'critical', origin: 'ours',
    why: {
      disrupt: x('It only reaches whoever is in the room with it, and it stays still while they look.', 'Só alcança quem está na mesma sala, e fica parado enquanto olham para ele.'),
      risk: x('It breaks the neck of whoever it catches as soon as nobody is looking.', 'Quebra o pescoço da vítima assim que param de olhar.'),
    },
  },
  ink: '#c4391f',
}
