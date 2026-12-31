// SCP-939: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '939', contain: 'keter', disrupt: 'keneq', risk: 'critical', origin: 'ours',
    why: {
      disrupt: x('When nine of them escaped, the towns nearby had to be evacuated.', 'Quando nove deles escaparam, foi preciso esvaziar as cidades próximas.'),
      risk: x('They usually kill with a single bite to the head or neck.', 'Costumam matar com uma única mordida, na cabeça ou no pescoço.'),
    },
  },
  button: 'f#d9594e:M1.500 12q10.500-15 21 0-10.500 15-21 0z;f:M4 9l2 4.500L8 7l2 6 2-7 2 7 2-6 2 6.500L20 9l2.500 3L20 15l-2-2.500-2 5.500-2-4-2 5-2-5-2 4-2-5.500L4 15l-2.500-3z',
  ink: '#b8574a',
}
