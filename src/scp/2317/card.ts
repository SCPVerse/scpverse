// SCP-2317: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  // The class changes with the badge: expunged for the lowest, Keter above it, none at the top.
  acs: {
    id: '2317', contain: 'keter', disrupt: 'amida', origin: 'ours',
    why: {
      disrupt: x('The file warns that one mistake in the daily ritual may end the world.', 'A ficha avisa que um erro no ritual diário pode acabar com o mundo.'),
    },
  },
  button: 'o:7,7,4.700;o:17,17,4.700;s:M9.500 9.500l5 5;c:20,4,1.200;c:4,20,1.200',
  ink: '#a81f17',
}
