// SCP-529: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '529', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('She is one small cat, and she affects nothing around her.', 'É uma gata pequena, e não afeta nada em volta.'),
      risk: x('The worst she does is scratch, and the scratches are ordinary.', 'O pior que faz é arranhar, e o arranhão é comum.'),
    },
  },
  button: 'f:M2 2l4 3.500h5L15 2v9q0 2-1 3h7.500v8.500H18V18h-5v4.500H9.500V16Q2 16 2 10z;d:6.300,9,1.200;d:10.700,9,1.200',
  ink: '#e0a62c',
}
