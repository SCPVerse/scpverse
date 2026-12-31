// SCP-131: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '131', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('There are only two of them, and they roam Site-19 without changing anything around them.', 'São só dois, e andam pelo Site-19 sem mudar nada em volta.'),
      risk: x('They hurt nobody. The trouble is that they distract people at delicate work and follow them into danger.', 'Não machucam. O problema é que distraem quem faz um trabalho delicado e vão atrás da pessoa até o perigo.'),
    },
  },
  button: 'f:M12 1.500q8.500 8 6.500 14-6.500 5-13 0-2-6 6.500-14z;d:12,11.500,4.200;c#5fb0e6:12,11.500,2.700;c:12,21,2',
  ink: '#d8702a',
}
