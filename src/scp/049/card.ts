// SCP-049: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '049', contain: 'euclid', disrupt: 'vlam', risk: 'critical', origin: 'ours',
    why: {
      disrupt: x('He had reached a few people in one house, and he came along without a fight.', 'Tinha alcançado poucas pessoas numa casa, e veio sem resistir.'),
      risk: x('One touch of his hand stops every function of the body.', 'Um toque da mão dele para todas as funções do corpo.'),
    },
  },
  button: 'f:M4 10Q5 2 12 3q5 1 5.500 6L22 20q-9 0-12-5-6-1-6-5z;d:11,9,2.200',
  ink: '#a08cc8',
}
