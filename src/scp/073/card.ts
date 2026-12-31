// SCP-073: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '073', contain: 'euclid', disrupt: 'vlam', risk: 'warning', origin: 'ours',
    why: {
      disrupt: x('Anything that grows in soil dies within 20 metres of him.', 'Tudo o que cresce na terra morre a menos de 20 metros dele.'),
      risk: x('He is polite and harms no one, but whoever attacks him receives the wound.', 'É educado e não machuca ninguém, mas quem o ataca recebe o ferimento.'),
    },
  },
  button: 'f:M3 3h12v18H3z;h:M15 3h1v18h-1l-2-3 2-3-3-3 3-3-2-3z;c:18,6,1.300;c:21,10,1;c:18,14,1.200;c:21,18,1',
  ink: '#c3d0de',
}
