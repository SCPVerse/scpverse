// SCP-682: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '682', contain: 'keter', disrupt: 'keneq', risk: 'critical', origin: 'ours',
    why: {
      disrupt: x('The Foundation keeps 50 kilometres of land around it empty of people.', 'A Fundação mantém 50 quilômetros de terra em volta dele sem moradores.'),
      risk: x('It has killed people in one breach after another.', 'Matou gente em uma fuga atrás da outra.'),
    },
  },
  button: 'f:M1.500 9Q8 2 16 3.500l7 5-3 2.500-3-2-2.500 2.500L12 9l-2.500 2.500L7 9l-2.500 2.500zM1.500 13.500L4.500 16 7 13.500 9.500 16l2.500-2.500 2.500 2.500 2.500-2.500 5.500 2Q18 22.500 11 21.500 3 21 1.500 13.500z;d:15,6.200,1.200',
  ink: '#6f7f1c',
}
