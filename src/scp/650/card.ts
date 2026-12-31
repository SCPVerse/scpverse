// SCP-650: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '650', contain: 'euclid', origin: 'ours', why: { disrupt: x('It once crossed the Site and turned up right behind a doctor, in his own office.', 'Uma vez atravessou o Sítio e apareceu bem atrás de um doutor, no escritório dele.'), risk: x('So far it has never attacked. The tests suggest it only wants to startle.', 'Até agora, nunca atacou. Os testes indicam que ela só quer assustar.') } },
  button: 'c:12,5,3.700;f:M5 22.500V13q1-3.500 7-3.500t7 3.500v9.500z;l:M12 11.500v9',
  ink: '#a3253f',
}
