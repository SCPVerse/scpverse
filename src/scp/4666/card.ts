// SCP-4666: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '4666', contain: 'keter', disrupt: 'ekhi', risk: 'critical', origin: 'ours',
    why: {
      disrupt: x('It can turn up at any house north of the 40th parallel, almost in an instant.', 'Pode aparecer em qualquer casa ao norte do paralelo 40, quase num instante.'),
      risk: x('On most of its visits the family is killed.', 'Na maioria das visitas, a família é morta.'),
    },
  },
  button: 'c:12,3.200,2.200;s:M12 5.500V14l-3 9M12 14l3 9M12 7l-4 9M12 7l4 9',
  ink: '#1f4a7a',
}
