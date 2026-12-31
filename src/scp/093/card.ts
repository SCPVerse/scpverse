// SCP-093: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '093', contain: 'euclid', disrupt: 'dark', risk: 'warning', origin: 'ours',
    why: {
      disrupt: x('It only opens the way when somebody holds it in front of a mirror.', 'Só abre passagem quando alguém o segura diante de um espelho.'),
      risk: x('Holding the disc does no harm. The danger is on the other side of the mirror.', 'Segurar o disco não machuca. O perigo está do outro lado do espelho.'),
    },
  },
  button: 'c#d2452f:12,12,8;o:12,12,9.500;l:M12 6v12M7 9.500h10',
  ink: '#a3301c',
}
